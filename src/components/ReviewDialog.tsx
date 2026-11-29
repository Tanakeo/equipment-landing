import { useEffect, useRef, useState } from "react";
import { X, Check } from "lucide-react";
import { addReview } from "../services/reviews";
import type { Review } from "../services/reviews";
import StarRating from "./StarRating";
import SpringyInput from "./SpringyInput";
import { useSite } from "../i18n";
import LoadingSuccessButton from "./LoadingSuccessButton";
import { useSubmissionFeedback } from "../hooks/useSubmissionFeedback";
export default function ReviewDialog({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (review: Review) => void;
}) {
  const site = useSite();
  const ref = useRef<HTMLDialogElement>(null);
  const openerRef = useRef(document.activeElement as HTMLElement | null);
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<{
    name?: "nameError";
    rating?: "ratingError";
    text?: "reviewError";
    storage?: "storageError";
  }>({});
  const [saved, setSaved] = useState(false);
  const feedback = useSubmissionFeedback();
  const savedSignature = useRef<string | null>(null);
  useEffect(() => {
    // Native dialog: only the explicit close button may dismiss it.
    ref.current?.setAttribute("closedby", "none");
    ref.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      queueMicrotask(() => openerRef.current?.focus());
    };
  }, []);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (feedback.busy.current) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim(),
      text = String(data.get("text") || "").trim();
    const next: typeof errors = {};
    if (!name) next.name = "nameError";
    if (!rating) next.rating = "ratingError";
    if (!text) next.text = "reviewError";
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        ref.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus(),
      );
      return;
    }
    const company = String(data.get("company") || "").trim();
    const signature = JSON.stringify({ name, company, rating, text });
    setSaved(false);
    void feedback.run(
      () => {
        if (savedSignature.current === signature) return;
        const review = addReview({ name, text, company, rating });
        savedSignature.current = signature;
        onAdd(review);
      },
      () => setSaved(true),
      () => setErrors({ storage: "storageError" }),
    );
  }
  return (
    <dialog
      ref={ref}
      className="review-dialog"
      aria-labelledby="review-title"
      aria-describedby="review-storage-note"
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (e.key !== "Tab") return;
        const controls = [
          ...e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([tabindex="-1"]), input:not([type="hidden"]), textarea, a[href]',
          ),
        ].filter(
          (el) =>
            !(
              el instanceof HTMLInputElement &&
              el.type === "radio" &&
              !el.checked &&
              rating > 0
            ),
        );
        const first = controls[0],
          last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
    >
      <button
        className="icon-button dialog-close"
        type="button"
        onClick={onClose}
        aria-label={site.ui.closeReview}
      >
        <X size={21} />
      </button>
      <form
        className="review-layout"
        onSubmit={submit}
        noValidate
        onChange={() => setSaved(false)}
      >
        <div className="review-context">
          <p className="eyebrow">{site.reviews.eyebrow}</p>
          <p className="review-context-title">{site.ui.reviewIntroTitle}</p>
          <p className="review-context-copy">{site.ui.reviewIntroText}</p>
          <fieldset
            className="review-rating"
            aria-describedby={errors.rating ? "rating-error" : undefined}
          >
            <legend>{site.ui.ratingLabel}</legend>
            <StarRating
              value={rating}
              onChange={(value) => {
                setRating(value);
                setSaved(false);
                setErrors((previous) => {
                  const next = { ...previous };
                  delete next.rating;
                  return next;
                });
              }}
              invalid={!!errors.rating}
            />
          </fieldset>
          {errors.rating && (
            <span id="rating-error" className="error">
              {site.ui[errors.rating]}
            </span>
          )}
        </div>
        <div className="review-editor">
          <h2 id="review-title">{site.ui.reviewTitle}</h2>
          <div className="review-author-row">
            <div>
              <SpringyInput
                label={site.ui.nameLabel}
                name="name"
                autoComplete="name"
                placeholder={site.ui.reviewNamePlaceholder}
                maxLength={80}
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "review-name-error" : undefined}
              />
              {errors.name && (
                <span id="review-name-error" className="error">
                  {site.ui[errors.name]}
                </span>
              )}
            </div>
            <div>
              <SpringyInput
                label={
                  <>
                    {site.ui.companyLabel}
                    <span className="review-optional"> · {site.ui.optional}</span>
                  </>
                }
                name="company"
                autoComplete="organization"
                placeholder={site.ui.companyLabel}
                maxLength={120}
              />
            </div>
          </div>
          <div className="review-message">
            <SpringyInput
              multiline
              label={site.ui.reviewLabel}
              name="text"
              rows={4}
              maxLength={2000}
              required
              aria-invalid={!!errors.text}
              aria-describedby={errors.text ? "review-text-error" : undefined}
              placeholder={site.ui.reviewPlaceholder}
            />
            {errors.text && (
              <span id="review-text-error" className="error">
                {site.ui[errors.text]}
              </span>
            )}
          </div>
          <p className="review-storage-note" id="review-storage-note">
            {site.ui.reviewStorageNote}
          </p>
          {errors.storage && (
            <p role="alert" className="error">
              {site.ui[errors.storage]}
            </p>
          )}
          <LoadingSuccessButton
            phase={feedback.phase}
            label={site.ui.saveReview}
            loadingLabel={site.ui.savingReview}
            successLabel={site.ui.reviewSuccess}
          />
          {saved && (
            <p className="form-result" role="status">
              <Check size={20} aria-hidden="true" />
              {site.ui.reviewSaved}
            </p>
          )}
        </div>
      </form>
    </dialog>
  );
}
