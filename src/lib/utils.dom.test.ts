// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyToClipboard, delay, downloadTextFile, fileToDataUrl } from './utils';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('delay', () => {
  it('resolves after the requested time', async () => {
    vi.useFakeTimers();
    const pending = delay(500);
    vi.advanceTimersByTime(500);
    await expect(pending).resolves.toBeUndefined();
  });
});

describe('downloadTextFile', () => {
  it('creates a downloadable anchor, clicks it and revokes the object URL', () => {
    const createObjectURL = vi.fn(() => 'blob:mock');
    const revokeSpy = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeSpy, configurable: true });
    let clickedDownload = '';
    let clickedHref = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clickedDownload = this.download;
      clickedHref = this.href;
    });

    downloadTextFile('shopping-list.txt', 'Flour\nEggs', 'text/csv');

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(clickedDownload).toBe('shopping-list.txt');
    expect(clickedHref).toContain('blob:mock');
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock');
    expect(document.querySelector('a')).toBeNull();
  });
});

describe('copyToClipboard', () => {
  it('uses the async Clipboard API in secure contexts', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });

    await expect(copyToClipboard('hello')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('returns false when the Clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });

    await expect(copyToClipboard('hello')).resolves.toBe(false);
  });

  it('falls back to execCommand outside secure contexts', async () => {
    vi.stubGlobal('navigator', {});
    Object.defineProperty(window, 'isSecureContext', { value: false, configurable: true });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });

    await expect(copyToClipboard('fallback text')).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('returns false when the fallback copy command fails', async () => {
    vi.stubGlobal('navigator', {});
    Object.defineProperty(window, 'isSecureContext', { value: false, configurable: true });
    Object.defineProperty(document, 'execCommand', { value: vi.fn().mockReturnValue(false), configurable: true });

    await expect(copyToClipboard('nope')).resolves.toBe(false);
  });
});

describe('fileToDataUrl', () => {
  it('reads a file as a base64 data URL', async () => {
    const file = new File(['hello'], 'hello.txt', { type: 'text/plain' });
    await expect(fileToDataUrl(file)).resolves.toBe('data:text/plain;base64,aGVsbG8=');
  });
});
