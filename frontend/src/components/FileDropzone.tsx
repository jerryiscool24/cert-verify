import { useDropzone } from 'react-dropzone';
import { formatBytes } from '../lib/format';

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

interface FileDropzoneProps {
  onFile: (file: File) => void;
  disabled?: boolean;
  file?: File | null;
}

export function FileDropzone({ onFile, disabled = false, file }: FileDropzoneProps) {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop: (accepted) => { if (accepted[0]) onFile(accepted[0]); },
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled,
  });

  const rejection = fileRejections[0];

  return (
    <div>
      <div
        {...getRootProps()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition-colors ${
          disabled
            ? 'cursor-not-allowed border-gray-200 bg-gray-50'
            : isDragActive
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-gray-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/30'
        }`}
      >
        <input {...getInputProps()} />
        <svg
          className={`mb-3 h-10 w-10 ${isDragActive ? 'text-indigo-500' : 'text-gray-400'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>

        {file ? (
          <div className="text-center">
            <p className="text-sm font-medium text-gray-900">{file.name}</p>
            <p className="mt-0.5 text-xs text-gray-500">{formatBytes(file.size)}</p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              {isDragActive ? 'Drop file here' : 'Drop file or click to browse'}
            </p>
            <p className="mt-1 text-xs text-gray-500">PDF, PNG, JPEG, DOCX — max 10 MB</p>
          </div>
        )}
      </div>

      {rejection && (
        <p className="mt-1.5 text-xs text-red-600">
          {rejection.errors[0]?.code === 'file-too-large'
            ? `File exceeds 10 MB limit`
            : rejection.errors[0]?.message ?? 'Invalid file'}
        </p>
      )}
    </div>
  );
}
