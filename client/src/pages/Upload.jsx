import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiUpload, FiX, FiImage } from 'react-icons/fi';
import { videoAPI } from '../services/api';
import { CATEGORIES } from '../utils/helpers';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const Upload = () => {
  const navigate = useNavigate();
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    category: 'Other'
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [step, setStep] = useState(1);

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 500 * 1024 * 1024) {
        toast.error('Video file must be less than 500MB');
        return;
      }
      setVideoFile(file);
      setFormData({ ...formData, title: file.name.replace(/\.[^/.]+$/, '') });
      setStep(2);
    }
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Thumbnail must be less than 5MB');
        return;
      }
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!videoFile) {
      toast.error('Please select a video file');
      return;
    }

    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    setUploading(true);

    try {
      const data = new FormData();
      data.append('video', videoFile);
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('tags', formData.tags);
      data.append('category', formData.category);

      const response = await videoAPI.upload(data, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(progress);
      });

      // Upload thumbnail if provided
      if (thumbnailFile && response.data.video._id) {
        const thumbData = new FormData();
        thumbData.append('thumbnail', thumbnailFile);
        await videoAPI.updateThumbnail(response.data.video._id, thumbData);
      }

      toast.success('Video uploaded successfully! It will be reviewed before publishing.');
      navigate('/studio');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Upload Video</h1>

      {step === 1 && (
        <div className="bg-gray-100 dark:bg-dark-200 rounded-xl p-12 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
          <input
            type="file"
            accept="video/*"
            onChange={handleVideoSelect}
            className="hidden"
            id="video-input"
          />
          <label
            htmlFor="video-input"
            className="cursor-pointer flex flex-col items-center"
          >
            <div className="w-20 h-20 bg-gray-200 dark:bg-dark-100 rounded-full flex items-center justify-center mb-4">
              <FiUpload size={32} className="text-gray-600 dark:text-gray-400" />
            </div>
            <p className="text-lg font-medium text-gray-900 dark:text-white">Select video to upload</p>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              MP4, WebM, or MOV (max 500MB)
            </p>
          </label>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Video details */}
            <div className="flex-1 space-y-4">
              <div className="bg-gray-100 dark:bg-dark-200 rounded-xl p-4 border border-gray-200 dark:border-transparent">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {videoFile?.name} ({(videoFile?.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoFile(null);
                      setStep(1);
                    }}
                    className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                {uploading && (
                  <div className="mb-4">
                    <div className="h-2 bg-gray-200 dark:bg-dark-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      Uploading... {uploadProgress}%
                    </p>
                  </div>
                )}
              </div>

              <Input
                label="Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter video title"
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your video..."
                  rows={5}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-dark-100 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 resize-none transition-colors"
                />
              </div>

              <Input
                label="Tags"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="Enter tags separated by commas"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-dark-100 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 transition-colors"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Thumbnail */}
            <div className="lg:w-80">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Thumbnail</label>
              <div className="aspect-video bg-gray-200 dark:bg-dark-200 rounded-xl overflow-hidden relative border border-gray-300 dark:border-transparent">
                {thumbnailPreview ? (
                  <>
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailFile(null);
                        setThumbnailPreview(null);
                      }}
                      className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black/70 text-white"
                    >
                      <FiX size={16} />
                    </button>
                  </>
                ) : (
                  <label
                    htmlFor="thumbnail-input"
                    className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-300 dark:hover:bg-dark-100 transition-colors"
                  >
                    <FiImage size={32} className="text-gray-500 mb-2" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">Upload thumbnail</span>
                  </label>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailSelect}
                  className="hidden"
                  id="thumbnail-input"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Recommended: 1280x720 (16:9)
              </p>
            </div>
          </div>

          <div className="bg-primary-50 dark:bg-dark-200 rounded-xl p-4 border border-primary-200 dark:border-transparent">
            <p className="text-sm text-gray-700 dark:text-gray-400">
              <strong className="text-gray-900 dark:text-white">Note:</strong> All uploaded videos will be reviewed before being published. Only Islamic content is permitted. May your contribution become Sadaqah Jariyah (ongoing charity) for you.
            </p>
          </div>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(-1)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={uploading}
              disabled={!videoFile || !formData.title.trim()}
            >
              Upload
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Upload;
