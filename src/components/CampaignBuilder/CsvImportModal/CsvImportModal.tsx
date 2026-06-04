import { useState, useRef, useCallback } from 'react';
import { Button } from '../../ui';
import { mockProducts } from '../../../data/products';
import type { OfferType } from '../../../types/offer';
import styles from './CsvImportModal.module.scss';

export interface CsvRow {
  skus: string;
  offer_title: string;
  reward_type: string;
  reward_amount: string;
}

interface Props {
  offerType: OfferType;
  onImport: (rows: CsvRow[]) => void;
  onClose: () => void;
  hasExistingImport?: boolean;
  initialRows?: CsvRow[];
}

const TEMPLATE_HEADER = 'skus,offer_title,reward_type,reward_amount';

const SAMPLE_ROWS: CsvRow[] = [
  { skus: '294710', offer_title: 'Cadbury Dairy Milk 180g', reward_type: 'points_fixed', reward_amount: '50' },
  { skus: '589301,589302,589303', offer_title: 'Any Otway Pasta 400g', reward_type: 'points_fixed', reward_amount: '30' },
  { skus: '613948', offer_title: 'Doritos Cheese Supreme 170g', reward_type: 'points_multiplier', reward_amount: '3' },
  { skus: '739152', offer_title: 'Nescafe Blend 43 150g', reward_type: 'credit', reward_amount: '2.00' },
];

const CSV_DISCLAIMER = '# NOTE: The rows below are examples. Delete them and replace with your own data.';

function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseCsv(text: string): CsvRow[] {
  const lines = text.trim().split('\n').filter(l => !l.startsWith('#'));
  if (lines.length < 2) return [];
  const headers = splitCsvLine(lines[0]).map(h => h.toLowerCase());
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const values = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = values[i] ?? ''; });
    return row as unknown as CsvRow;
  });
}

function validateRow(row: CsvRow): string | null {
  if (!row.skus) return 'Missing SKU';
  const skuList = row.skus.split(',').map(s => s.trim()).filter(Boolean);
  for (const sku of skuList) {
    const product = mockProducts.find(p => p.sku === sku);
    if (!product) return `SKU "${sku}" not found in catalog`;
  }
  if (!['points_fixed', 'points_multiplier', 'credit'].includes(row.reward_type)) {
    return `Invalid reward type "${row.reward_type}"`;
  }
  const amount = Number(row.reward_amount);
  if (isNaN(amount) || amount <= 0) return 'Invalid reward amount';
  return null;
}

export function CsvImportModal({ offerType, onImport, onClose, hasExistingImport, initialRows }: Props) {
  const [step, setStep] = useState<'upload' | 'preview'>(initialRows ? 'preview' : 'upload');
  const [parsedRows, setParsedRows] = useState<CsvRow[]>(initialRows ?? []);
  const [errors, setErrors] = useState<(string | null)[]>(() => (initialRows ?? []).map(validateRow));
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState(initialRows ? 'Previously imported' : '');
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const [showOverrideWarning, setShowOverrideWarning] = useState(false);
  const [modalWidth, setModalWidth] = useState(560);
  const pendingFileRef = useRef<File | null>(null);
  const pendingTextRef = useRef<{ text: string; name: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const resizingRef = useRef(false);

  const handleDownloadTemplate = () => {
    const sampleCsv = [
      CSV_DISCLAIMER,
      TEMPLATE_HEADER,
      ...SAMPLE_ROWS.map(r => {
        const skuField = r.skus.includes(',') ? `"${r.skus}"` : r.skus;
        return `${skuField},${r.offer_title},${r.reward_type},${r.reward_amount}`;
      }),
    ].join('\n');
    const blob = new Blob([sampleCsv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${offerType}_offers_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const finishParsing = useCallback((text: string, fileName: string) => {
    const rows = parseCsv(text);
    const rowErrors = rows.map(validateRow);
    setParsedRows(rows);
    setErrors(rowErrors);
    setUploadedFileName(fileName);
    setStep('preview');
    setUploadProgress(null);
  }, []);

  const simulateProgress = useCallback((file: File) => {
    setUploadedFileName(file.name);
    setUploadProgress(0);
    const totalSteps = 20;
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setUploadProgress(Math.min((currentStep / totalSteps) * 100, 95));
      if (currentStep >= totalSteps) clearInterval(interval);
    }, 40);

    const reader = new FileReader();
    reader.onload = (e) => {
      clearInterval(interval);
      setUploadProgress(100);
      setTimeout(() => {
        finishParsing(e.target?.result as string, file.name);
      }, 300);
    };
    reader.readAsText(file);
  }, [finishParsing]);

  const startFileUpload = useCallback((file: File) => {
    if (hasExistingImport) {
      pendingFileRef.current = file;
      pendingTextRef.current = null;
      setShowOverrideWarning(true);
      return;
    }
    simulateProgress(file);
  }, [hasExistingImport, simulateProgress]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) startFileUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) startFileUpload(file);
  };

  const handleSheetImport = async () => {
    if (!sheetUrl.trim()) return;

    if (hasExistingImport) {
      pendingFileRef.current = null;
      pendingTextRef.current = { text: '', name: 'Google Sheet' };
      setShowOverrideWarning(true);
      return;
    }

    await doSheetImport();
  };

  const doSheetImport = async () => {
    setSheetLoading(true);
    setSheetError('');

    try {
      const match = sheetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (!match) {
        setSheetError('Please enter a valid Google Sheets URL');
        setSheetLoading(false);
        return;
      }
      const sheetId = match[1];
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
      const response = await fetch(csvUrl);
      if (!response.ok) throw new Error('Could not fetch sheet');
      const text = await response.text();
      finishParsing(text, 'Google Sheet');
    } catch {
      setSheetError('Could not import sheet. Make sure it\'s publicly accessible or shared via link.');
    } finally {
      setSheetLoading(false);
    }
  };

  const handleOverrideConfirm = () => {
    setShowOverrideWarning(false);
    if (pendingFileRef.current) {
      simulateProgress(pendingFileRef.current);
      pendingFileRef.current = null;
    } else if (pendingTextRef.current) {
      pendingTextRef.current = null;
      doSheetImport();
    }
  };

  const handleOverrideCancel = () => {
    setShowOverrideWarning(false);
    pendingFileRef.current = null;
    pendingTextRef.current = null;
  };

  const handleCellEdit = (rowIndex: number, field: keyof CsvRow, value: string) => {
    setParsedRows(prev => {
      const updated = [...prev];
      updated[rowIndex] = { ...updated[rowIndex], [field]: value };
      const newErrors = [...errors];
      newErrors[rowIndex] = validateRow(updated[rowIndex]);
      setErrors(newErrors);
      return updated;
    });
  };

  const handleResizeStart = (e: React.MouseEvent, side: 'left' | 'right') => {
    e.preventDefault();
    e.stopPropagation();
    resizingRef.current = true;
    const startX = e.clientX;
    const startWidth = modalWidth;

    const onMouseMove = (ev: MouseEvent) => {
      if (!resizingRef.current) return;
      const delta = side === 'right' ? ev.clientX - startX : startX - ev.clientX;
      const newWidth = Math.max(480, Math.min(1200, startWidth + delta * 2));
      setModalWidth(newWidth);
    };

    const onMouseUp = () => {
      resizingRef.current = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const validCount = errors.filter(e => e === null).length;
  const hasErrors = errors.some(e => e !== null);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} style={{ width: modalWidth }} onClick={e => e.stopPropagation()}>
        {/* Resize handles */}
        <div
          className={`${styles.resizeHandle} ${styles.resizeLeft}`}
          onMouseDown={e => handleResizeStart(e, 'left')}
        />
        <div
          className={`${styles.resizeHandle} ${styles.resizeRight}`}
          onMouseDown={e => handleResizeStart(e, 'right')}
        />

        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>
              {step === 'upload' ? 'Import offers' : 'Review imported offers'}
            </h2>
            <p className={styles.modalSubtitle}>
              {step === 'upload'
                ? 'Upload a CSV to import product offers in bulk.'
                : `${uploadedFileName} — ${parsedRows.length} row${parsedRows.length !== 1 ? 's' : ''} found`}
            </p>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {showOverrideWarning && (
          <div className={styles.warningBanner}>
            <div className={styles.warningContent}>
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" className={styles.warningIcon}>
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>Importing a new file will replace your previous upload.</span>
            </div>
            <div className={styles.warningActions}>
              <button className={styles.warningCancel} onClick={handleOverrideCancel}>Cancel</button>
              <button className={styles.warningConfirm} onClick={handleOverrideConfirm}>Replace</button>
            </div>
          </div>
        )}

        {step === 'upload' && (
          <div className={styles.uploadStep}>
            <div className={styles.templateSection}>
              <div className={styles.templateHeader}>
                <div>
                  <div className={styles.sectionLabel}>Download CSV Template</div>
                  <p className={styles.sectionDesc}>
                    Use our template to ensure your data is formatted correctly.
                  </p>
                </div>
                <button className={styles.templateBtn} onClick={handleDownloadTemplate}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Download Template
                </button>
              </div>

              <div className={styles.exampleTable}>
                <table>
                  <thead>
                    <tr>
                      <th>skus</th>
                      <th>offer_title</th>
                      <th>reward_type</th>
                      <th>reward_amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_ROWS.slice(0, 2).map((row, i) => (
                      <tr key={i}>
                        <td>{row.skus}</td>
                        <td>{row.offer_title}</td>
                        <td>{row.reward_type}</td>
                        <td>{row.reward_amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className={styles.templateDisclaimer}>
                The template includes example rows — delete them before adding your own data.
              </p>
            </div>

            <div className={styles.uploadSection}>
              <div className={styles.sectionLabel}>Upload File</div>
              <p className={styles.sectionDesc}>Accepted format: .csv</p>

              <div
                className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                <div className={styles.uploadIconWrap}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="28" height="28">
                    <path d="M12 16V4m0 0L8 8m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className={styles.dropzoneText}>Drag & drop file here</span>
                <span className={styles.dropzoneHint}>or click to browse, up to 5 MB max</span>
                <span className={styles.browseLink}>Browse File</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  className={styles.hiddenInput}
                  onChange={handleFileChange}
                />
              </div>

              {uploadProgress !== null && (
                <div className={styles.progressSection}>
                  <div className={styles.progressFile}>
                    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" className={styles.fileIcon}>
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                    </svg>
                    <div className={styles.progressInfo}>
                      <span className={styles.progressFileName}>{uploadedFileName}</span>
                      <span className={styles.progressStatus}>
                        {uploadProgress < 100 ? 'Uploading…' : 'Complete'}
                      </span>
                    </div>
                    <button className={styles.progressCancel} onClick={(e) => {
                      e.stopPropagation();
                      setUploadProgress(null);
                      setUploadedFileName('');
                    }}>
                      <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}
            </div>

            <div className={styles.divider}>
              <span className={styles.dividerText}>OR import from online sheet</span>
            </div>

            <div className={styles.sheetSection}>
              <div className={styles.sheetInput}>
                <span className={styles.sheetPrefix}>https://</span>
                <input
                  type="text"
                  className={styles.sheetUrl}
                  placeholder="docs.google.com/spreadsheets/d/..."
                  value={sheetUrl}
                  onChange={e => { setSheetUrl(e.target.value); setSheetError(''); }}
                />
                <button
                  className={styles.sheetBtn}
                  onClick={handleSheetImport}
                  disabled={sheetLoading || !sheetUrl.trim()}
                >
                  {sheetLoading ? 'Loading…' : 'Upload'}
                </button>
              </div>
              {sheetError && <p className={styles.sheetError}>{sheetError}</p>}
            </div>

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button disabled>Import offers</Button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className={styles.previewStep}>
            <div className={styles.previewSummary}>
              <div className={styles.summaryBadge}>
                {validCount} valid offer{validCount !== 1 ? 's' : ''}
              </div>
              {hasErrors && (
                <div className={styles.summaryError}>
                  {parsedRows.length - validCount} with errors
                </div>
              )}
              <span className={styles.editHint}>Click any cell to edit</span>
            </div>

            <div className={styles.previewTableWrap}>
              <table className={styles.previewTable}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>SKUs</th>
                    <th>Offer Title</th>
                    <th>Reward Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.map((row, i) => (
                    <tr key={i} className={errors[i] ? styles.errorRow : ''}>
                      <td>{i + 1}</td>
                      <td>
                        <input
                          className={styles.cellInput}
                          value={row.skus}
                          onChange={e => handleCellEdit(i, 'skus', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className={styles.cellInput}
                          value={row.offer_title}
                          onChange={e => handleCellEdit(i, 'offer_title', e.target.value)}
                        />
                      </td>
                      <td>
                        <select
                          className={styles.cellSelect}
                          value={row.reward_type}
                          onChange={e => handleCellEdit(i, 'reward_type', e.target.value)}
                        >
                          <option value="points_fixed">Points</option>
                          <option value="points_multiplier">Multiplier</option>
                          <option value="credit">Credit</option>
                        </select>
                      </td>
                      <td>
                        <input
                          className={styles.cellInput}
                          value={row.reward_amount}
                          onChange={e => handleCellEdit(i, 'reward_amount', e.target.value)}
                          style={{ width: 60 }}
                        />
                      </td>
                      <td>
                        {errors[i] ? (
                          <span className={styles.statusError}>{errors[i]}</span>
                        ) : (
                          <span className={styles.statusOk}>Valid</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hasErrors && (
              <p className={styles.errorHint}>
                Rows with errors will be skipped. Fix them inline above, or re-upload your CSV.
              </p>
            )}

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={() => { setStep('upload'); setUploadProgress(null); }}>
                Re-upload
              </Button>
              <Button onClick={() => onImport(parsedRows.filter((_, i) => !errors[i]))} disabled={validCount === 0}>
                Import {validCount} offer{validCount !== 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
