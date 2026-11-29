export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} message pesan untuk pengguna (Bahasa Indonesia)
   * @param {{ code?: string, fields?: Record<string,string>, details?: object }} [extra]
   */
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = extra.code;
    this.fields = extra.fields;
    this.details = extra.details;
  }
}

export const badRequest = (fields, message = 'Data yang dikirim belum valid.') =>
  new HttpError(400, message, { code: 'VALIDATION_ERROR', fields });
export const unauthorized = (message = 'Sesi tidak valid. Silakan masuk kembali.') =>
  new HttpError(401, message, { code: 'UNAUTHORIZED' });
export const notFound = (message = 'Data tidak ditemukan.') =>
  new HttpError(404, message, { code: 'NOT_FOUND' });
export const conflict = (message, code = 'CONFLICT', details) =>
  new HttpError(409, message, { code, details });
