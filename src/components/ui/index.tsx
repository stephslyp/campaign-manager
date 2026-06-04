import { type ReactNode, useState, useRef, useCallback, useEffect } from 'react';
import gsap from 'gsap';
import styles from './ui.module.scss';

// ─── Button ────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return (
    <button
      className={`${styles.btn} ${styles[variant]} ${size !== 'md' ? styles[size] : ''} ${className ?? ''}`}
      {...props}
    />
  );
}

// ─── Input ─────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  maxChars?: number;
  value?: string | number;
}

export function Input({ label, error, maxChars, value, ...props }: InputProps) {
  return (
    <div className={styles.inputWrapper}>
      {label && <label className={styles.inputLabel}>{label}</label>}
      <input
        className={`${styles.input} ${error ? styles.hasError : ''}`}
        value={value}
        {...props}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {error && <span className={styles.inputError}>{error}</span>}
        {maxChars !== undefined && (
          <span className={styles.charCount}>{String(value ?? '').length}/{maxChars}</span>
        )}
      </div>
    </div>
  );
}

// ─── Textarea ──────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  maxChars?: number;
  value?: string;
}

export function Textarea({ label, error, maxChars, value, ...props }: TextareaProps) {
  return (
    <div className={styles.inputWrapper}>
      {label && <label className={styles.inputLabel}>{label}</label>}
      <textarea
        className={`${styles.textarea} ${error ? styles.hasError : ''}`}
        value={value}
        {...props}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {error && <span className={styles.inputError}>{error}</span>}
        {maxChars !== undefined && (
          <span className={styles.charCount}>{String(value ?? '').length}/{maxChars}</span>
        )}
      </div>
    </div>
  );
}

// ─── RadioGroup ────────────────────────────
interface RadioOption {
  value: string;
  label: string;
}

interface RadioGroupProps {
  label?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
}

export function RadioGroup({ label, options, value, onChange }: RadioGroupProps) {
  return (
    <div className={styles.radioGroup}>
      {label && <span className={styles.radioGroupLabel}>{label}</span>}
      <div className={styles.radioOptions}>
        {options.map(opt => (
          <label
            key={opt.value}
            className={`${styles.radioOption} ${value === opt.value ? styles.selected : ''}`}
            onClick={() => onChange(opt.value)}
          >
            <span className={styles.radioDot} />
            <input type="radio" name={label} checked={value === opt.value} readOnly />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}

// ─── Toggle ────────────────────────────────
interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <div className={styles.toggle} onClick={() => onChange(!checked)}>
      <div className={`${styles.toggleTrack} ${checked ? styles.active : ''}`}>
        <div className={styles.toggleThumb} />
      </div>
      <span className={styles.toggleLabel}>{label}</span>
    </div>
  );
}

// ─── Accordion ─────────────────────────────
interface AccordionItemData {
  id: string;
  title: string;
  badge?: string;
  hint?: string;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItemData[];
  defaultExpanded?: string[];
}

function AccordionPanel({ item, isExpanded, onToggle }: {
  item: AccordionItemData;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    if (isExpanded) {
      // Expand
      gsap.set(el, { display: 'block', height: 'auto' });
      const fullHeight = el.scrollHeight;
      gsap.fromTo(el,
        { height: 0, opacity: 0 },
        { height: fullHeight, opacity: 1, duration: 0.3, ease: 'power2.out',
          onComplete: () => gsap.set(el, { height: 'auto' })
        }
      );
    } else {
      // Collapse
      gsap.to(el, {
        height: 0, opacity: 0, duration: 0.25, ease: 'power2.in',
        onComplete: () => gsap.set(el, { display: 'none' })
      });
    }
  }, [isExpanded]);

  const handleClick = () => {
    onToggle();
    // If opening (currently closed), scroll to top after animation
    if (!isExpanded && headerRef.current) {
      setTimeout(() => {
        headerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  };

  return (
    <div className={`${styles.accordionItem} ${isExpanded ? styles.expanded : ''}`}>
      <div ref={headerRef} className={styles.accordionHeader} onClick={handleClick}>
        <span className={styles.accordionTitle}>
          {item.title}
          {item.badge && <span className={styles.accordionBadge}>{item.badge}</span>}
          {item.hint && <span className={styles.accordionHint}>{item.hint}</span>}
        </span>
        <svg
          className={`${styles.accordionChevron} ${isExpanded ? styles.expanded : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </div>
      <div ref={contentRef} style={{ overflow: 'hidden', display: isExpanded ? 'block' : 'none' }}>
        <div ref={innerRef} className={styles.accordionContent}>
          {item.content}
        </div>
      </div>
    </div>
  );
}

export function Accordion({ items, defaultExpanded = [] }: AccordionProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(defaultExpanded));

  const toggle = useCallback((id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return (
    <div className={styles.accordion}>
      {items.map(item => (
        <AccordionPanel
          key={item.id}
          item={item}
          isExpanded={expanded.has(item.id)}
          onToggle={() => toggle(item.id)}
        />
      ))}
    </div>
  );
}

// ─── SearchInput ───────────────────────────
interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function SearchInput(props: SearchInputProps) {
  return (
    <div className={styles.searchWrapper}>
      <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
      </svg>
      <input className={styles.searchInput} {...props} />
    </div>
  );
}

// ─── Chip ──────────────────────────────────
interface ChipProps {
  label: string;
  onRemove?: () => void;
}

export function Chip({ label, onRemove }: ChipProps) {
  return (
    <span className={styles.chip}>
      {label}
      {onRemove && (
        <button className={styles.chipRemove} onClick={onRemove}>&times;</button>
      )}
    </span>
  );
}

// ─── SegmentedToggle ───────────────────────
interface SegmentedToggleProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function SegmentedToggle({ options, value, onChange }: SegmentedToggleProps) {
  return (
    <div className={styles.segmentedToggle}>
      {options.map(opt => (
        <button
          key={opt.value}
          className={`${styles.segmentedOption} ${value === opt.value ? styles.active : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
