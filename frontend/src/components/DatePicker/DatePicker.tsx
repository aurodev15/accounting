import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { InputHTMLAttributes } from "react";
import styles from "./DatePicker.module.css";

type BaseInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange" | "readOnly"
>;

type DatePickerProps = BaseInputProps & {
  value?: string;
  onValueChange?: (value: string) => void;
  triggerClassName?: string;
  /**
   * This is used if you want two date picker for a range.
   * One for the start date and one for the end date.
   */
  rangeStart?: string;
  /**
   * This is used if you want two date picker for a range.
   * One for the start date and one for the end date.
   */
  rangeEnd?: string;
  iconVariant?: "primary" | "secondary";
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default function DatePicker({
  value,
  onValueChange,
  placeholder = "YYYY-MM-DD",
  triggerClassName,
  rangeStart,
  rangeEnd,
  iconVariant,
  ...inputProps
}: DatePickerProps) {
  const parsedValue = useMemo(() => parseDate(value), [value]);
  const parsedRangeStart = useMemo(() => parseDate(rangeStart), [rangeStart]);
  const parsedRangeEnd = useMemo(() => parseDate(rangeEnd), [rangeEnd]);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"day" | "month" | "year">("day");
  const [visibleMonth, setVisibleMonth] = useState<Date>(
    parsedValue ?? new Date()
  );

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [popoverStyle, setPopoverStyle] = useState<{
    top?: number;
    left?: number;
  }>({});

  // Live-reacting position calculation
  useLayoutEffect(() => {
    if (!open || !wrapperRef.current || !popoverRef.current) return;

    const calculatePosition = () => {
      if (!wrapperRef.current || !popoverRef.current) return;
      const triggerRect = wrapperRef.current.getBoundingClientRect();
      const popoverWidth = 260; // Slightly adjusted from 240
      const popoverHeight = popoverRef.current.offsetHeight || 320;
      const padding = 8;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Horizontal positioning (X-axis)
      let left = triggerRect.left;
      if (left + popoverWidth + padding > viewportWidth) {
        left = viewportWidth - popoverWidth - padding;
      }
      if (left < padding) {
        left = padding;
      }

      // Vertical positioning (Y-axis) - SMART FLIP Logic
      let top = triggerRect.bottom + padding;
      if (triggerRect.bottom + popoverHeight + padding > viewportHeight) {
        const topPosition = triggerRect.top - popoverHeight - padding;
        if (topPosition > padding) {
          top = topPosition;
        }
      }

      setPopoverStyle({ top, left });
    };

    // Initial calculation
    calculatePosition();

    // Attach listeners for live-reacting positions
    window.addEventListener("resize", calculatePosition);
    window.addEventListener("scroll", calculatePosition, true); // Capture phase to catch nested scrolls

    return () => {
      window.removeEventListener("resize", calculatePosition);
      window.removeEventListener("scroll", calculatePosition, true);
    };
  }, [open]);

  const [prevParsedValue, setPrevParsedValue] = useState(parsedValue);
  if (parsedValue !== prevParsedValue) {
    setPrevParsedValue(parsedValue);
    if (parsedValue) {
      setVisibleMonth(parsedValue);
    }
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        // Close when clicking on the backdrop, but keep current value
        setOpen(false);
      }
    }

    if (open) {
      window.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const startOfMonth = useMemo(
    () => new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1),
    [visibleMonth]
  );
  const startDay = startOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = useMemo(
    () =>
      new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + 1,
        0
      ).getDate(),
    [visibleMonth]
  );

  const days: Date[] = useMemo(() => {
    const result: Date[] = [];
    // Leading days from previous month
    for (let i = 0; i < startDay; i += 1) {
      const date = new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth(),
        i - startDay + 1
      );
      result.push(date);
    }
    // Current month
    for (let day = 1; day <= daysInMonth; day += 1) {
      result.push(
        new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day)
      );
    }
    // Trailing days to fill last week (up to 42 cells)
    while (result.length % 7 !== 0) {
      const last = result[result.length - 1];
      const date = new Date(
        last.getFullYear(),
        last.getMonth(),
        last.getDate() + 1
      );
      result.push(date);
    }
    return result;
  }, [visibleMonth, startDay, daysInMonth]);

  const today = useMemo(() => new Date(), []);

  const handleSelectDate = (date: Date) => {
    const formatted = formatDate(date);
    onValueChange?.(formatted);
    setOpen(false);
  };

  const handlePrev = () => {
    setVisibleMonth((prev) =>
      view === "day"
        ? new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
        : view === "month"
          ? new Date(prev.getFullYear() - 1, prev.getMonth(), 1)
          : new Date(prev.getFullYear() - 12, prev.getMonth(), 1)
    );
  };

  const handleNext = () => {
    setVisibleMonth((prev) =>
      view === "day"
        ? new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
        : view === "month"
          ? new Date(prev.getFullYear() + 1, prev.getMonth(), 1)
          : new Date(prev.getFullYear() + 12, prev.getMonth(), 1)
    );
  };

  const monthName = visibleMonth.toLocaleString("default", {
    month: "long",
  });
  const yearNumber = visibleMonth.getFullYear();

  const years = useMemo(() => {
    const startYear = yearNumber - 6;
    return Array.from({ length: 12 }, (_, index) => startYear + index);
  }, [yearNumber]);

  const handleToggleOpen = () => {
    if (!open) {
      // When opening, always start from the currently selected date (or today)
      setView("day");
      setVisibleMonth(parsedValue ?? new Date());
    }
    setOpen((prev) => !prev);
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        type="button"
        className={`${styles.trigger} ${triggerClassName || ""}`}
        onClick={handleToggleOpen}
      >
        <input
          {...inputProps}
          type="text"
          readOnly
          value={value ?? ""}
          placeholder={placeholder}
          className={styles.input}
        />
        <svg
          aria-hidden="true"
          className={`${styles.icon} ${iconVariant ? styles[`icon-${iconVariant}`] : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
      </button>

      {open && (
        <div
          ref={popoverRef}
          className={styles.popover}
          style={{
            position: "fixed",
            top: popoverStyle.top,
            left: popoverStyle.left,
          }}
        >
          <div className={styles.monthHeader}>
            <button
              type="button"
              className={styles.navButton}
              onClick={handlePrev}
            >
              ‹
            </button>
            <div className={styles.labelGroup}>
              {view !== "month" && (
                <button
                  type="button"
                  className={styles.monthButton}
                  onClick={() => setView("month")}
                >
                  {monthName}
                </button>
              )}
              {view !== "year" && (
                <button
                  type="button"
                  className={styles.yearButton}
                  onClick={() => setView("year")}
                >
                  {yearNumber}
                </button>
              )}
            </div>
            <button
              type="button"
              className={styles.navButton}
              onClick={handleNext}
            >
              ›
            </button>
          </div>

          {view === "day" && (
            <>
              <div className={styles.weekdays}>
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                  <span key={day} className={styles.weekday}>
                    {day}
                  </span>
                ))}
              </div>

              <div className={styles.grid}>
                {days.map((date) => {
                  const isCurrentMonth =
                    date.getMonth() === visibleMonth.getMonth();
                  const isToday = date.toDateString() === today.toDateString();
                  const isSelected =
                    parsedValue &&
                    date.toDateString() === parsedValue.toDateString();

                  // Range calculation
                  let isInRange = false;
                  let isRangeStart = false;
                  let isRangeEnd = false;

                  if (parsedRangeStart && parsedRangeEnd) {
                    const d = date.getTime();
                    const s = parsedRangeStart.getTime();
                    const e = parsedRangeEnd.getTime();
                    if (d >= s && d <= e) {
                      isInRange = true;
                      if (d === s) isRangeStart = true;
                      if (d === e) isRangeEnd = true;
                    }
                  }

                  const dayClasses = [
                    styles.day,
                    !isCurrentMonth ? styles.dayMuted : "",
                    isToday ? styles.dayToday : "",
                    isSelected ? styles.daySelected : "",
                    isInRange ? styles.dayInRange : "",
                    isRangeStart ? styles.dayRangeStart : "",
                    isRangeEnd ? styles.dayRangeEnd : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <button
                      type="button"
                      key={date.toISOString()}
                      className={dayClasses}
                      onClick={() => handleSelectDate(date)}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {view === "month" && (
            <div className={styles.monthGrid}>
              {[
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
              ].map((label, index) => {
                const isSelected =
                  parsedValue &&
                  parsedValue.getFullYear() === visibleMonth.getFullYear() &&
                  parsedValue.getMonth() === index;
                const isCurrentMonth =
                  visibleMonth.getMonth() === index &&
                  visibleMonth.getFullYear() === today.getFullYear() &&
                  today.getMonth() === index;

                const classes = [
                  styles.monthCell,
                  isSelected ? styles.monthCellSelected : "",
                  isCurrentMonth ? styles.monthCellCurrent : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={label}
                    type="button"
                    className={classes}
                    onClick={() => {
                      setVisibleMonth(
                        (prev) => new Date(prev.getFullYear(), index, 1)
                      );
                      setView("day");
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {view === "year" && (
            <div className={styles.yearGrid}>
              {years.map((year) => {
                const isSelected =
                  parsedValue && parsedValue.getFullYear() === year;
                const isCurrentYear = today.getFullYear() === year;

                const classes = [
                  styles.yearCell,
                  isSelected ? styles.yearCellSelected : "",
                  isCurrentYear ? styles.yearCellCurrent : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={year}
                    type="button"
                    className={classes}
                    onClick={() => {
                      setVisibleMonth(
                        (prev) => new Date(year, prev.getMonth(), 1)
                      );
                      setView("month");
                    }}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
