import UploadDropzone from '@/components/upload/upload-dropzone'

export default function UploadPage() {
  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#f5f5f5]">Upload</h1>
        <p className="text-sm text-[#888] mt-0.5">Screenshot, paste text, or drag a file</p>
      </div>
      <UploadDropzone />
    </div>
  )
}
