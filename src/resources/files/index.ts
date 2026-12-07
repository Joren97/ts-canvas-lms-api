import type { HttpClient } from '../../client/http-client.js';
import type { CanvasFile, CourseFileUploadOptions } from '../../types/index.js';

interface UploadInitiation {
  upload_url: string;
  upload_params: Record<string, string>;
}

/** Methods for uploading course files and retrieving their inline preview URLs. */
export class Files {
  constructor(private readonly http: HttpClient) {}

  /**
   * Upload a file into a course's default files folder using Canvas's three-step upload workflow.
   * The access token is sent only to Canvas, never to the signed upload destination.
   * @see https://developerdocs.instructure.com/services/canvas/basics/file.file_uploads#method.file_uploads.post
   * @see https://developerdocs.instructure.com/services/canvas/resources/files#method.folders.create_file
   */
  async uploadToCourse(courseId: string | number, file: Blob, options: CourseFileUploadOptions): Promise<CanvasFile> {
    const form = new FormData();
    form.append('name', options.name);
    form.append('size', String(file.size));
    form.append('content_type', options.content_type);
    const initiated = await this.http.request(
      `/api/v1/courses/${encodeURIComponent(String(courseId))}/files`,
      { method: 'POST', body: form },
    );
    const upload = await initiated.json() as UploadInitiation;
    const completed = await this.http.uploadToSignedUrl(upload.upload_url, upload.upload_params, file, options.name);
    return await completed.json() as CanvasFile;
  }

  /**
   * Get the URL intended for embedding a Canvas file as inline content.
   * @see https://developerdocs.instructure.com/services/canvas/resources/files#method.files.public_url
   */
  async getInlinePreviewUrl(fileId: string | number): Promise<string> {
    const result = await this.http.get<{ public_url: string }>(
      `/api/v1/files/${encodeURIComponent(String(fileId))}/public_url`,
    );
    return result.public_url;
  }
}
