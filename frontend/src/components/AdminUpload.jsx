import { useParams, NavLink } from 'react-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../utils/axiosClient';
import Navbar from './Navbar';
import { Upload, ArrowLeft, CheckCircle2, Film, AlertCircle } from 'lucide-react';

function AdminUpload() {
    const { problemId } = useParams();
    
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedVideo, setUploadedVideo] = useState(null);
    
    const {
      register,
      handleSubmit,
      watch,
      formState: { errors },
      reset,
      setError,
      clearErrors
    } = useForm();
  
    const selectedFile = watch('videoFile')?.[0];
  
    const onSubmit = async (data) => {
      const file = data.videoFile[0];
      
      setUploading(true);
      setUploadProgress(0);
      clearErrors();
  
      try {
        const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
        const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;
  
        const formData = new FormData();
        formData.append('file', file);
        formData.append('signature', signature);
        formData.append('timestamp', timestamp);
        formData.append('public_id', public_id);
        formData.append('api_key', api_key);
  
        const uploadResponse = await axios.post(upload_url, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(progress);
          },
        });
  
        const cloudinaryResult = uploadResponse.data;
  
        const metadataResponse = await axiosClient.post('/video/save', {
          problemId: problemId,
          cloudinaryPublicId: cloudinaryResult.public_id,
          secureUrl: cloudinaryResult.secure_url,
          duration: cloudinaryResult.duration,
        });
  
        setUploadedVideo(metadataResponse.data.videoSolution);
        reset();
      } catch (err) {
        console.error('Upload error:', err);
        setError('root', {
          type: 'manual',
          message: err.response?.data?.message || 'Upload failed. Please try again.'
        });
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    };
  
    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };
  
    const formatDuration = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };
  
    return (
      <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans">
        <Navbar />

        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8 space-y-6">
          <NavLink 
            to="/admin/video" 
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-white transition-all flex items-center gap-1.5 text-xs font-medium w-fit"
          >
            <ArrowLeft className="w-4 h-4" /> Video Management
          </NavLink>

          <div className="p-8 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur-2xl shadow-2xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Upload Editorial Video</h2>
                <p className="text-xs text-slate-400">Direct upload to Cloudinary CDN</p>
              </div>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">
                  Select Video File (MP4, MOV, max 100MB)
                </label>
                <input
                  type="file"
                  accept="video/*"
                  {...register('videoFile', {
                    required: 'Please select a video file',
                    validate: {
                      isVideo: (files) => {
                        if (!files || !files[0]) return 'Please select a video file';
                        const file = files[0];
                        return file.type.startsWith('video/') || 'Please select a valid video file';
                      },
                      fileSize: (files) => {
                        if (!files || !files[0]) return true;
                        const file = files[0];
                        const maxSize = 100 * 1024 * 1024;
                        return file.size <= maxSize || 'File size must be less than 100MB';
                      }
                    }
                  })}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30 file:cursor-pointer border border-slate-800 rounded-xl bg-slate-950/60 p-2"
                  disabled={uploading}
                />
                {errors.videoFile && (
                  <span className="text-rose-400 text-xs mt-1 block font-medium">{errors.videoFile.message}</span>
                )}
              </div>

              {selectedFile && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <span className="font-bold text-cyan-400 block flex items-center gap-1.5">
                    <Film className="w-4 h-4" /> Ready for Upload:
                  </span>
                  <p className="text-slate-200 truncate">{selectedFile.name}</p>
                  <p className="text-slate-500 font-mono">Size: {formatFileSize(selectedFile.size)}</p>
                </div>
              )}

              {uploading && (
                <div className="space-y-2 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                  <div className="flex justify-between text-slate-300">
                    <span>Uploading to Cloudinary...</span>
                    <span className="text-cyan-400 font-bold">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {errors.root && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.root.message}</span>
                </div>
              )}

              {uploadedVideo && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4" /> Video Editorial Saved Successfully!
                  </div>
                  <p className="font-mono text-slate-300">Duration: {formatDuration(uploadedVideo.duration)}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all disabled:opacity-50 cursor-pointer"
              >
                {uploading ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Uploading Video...
                  </>
                ) : 'Upload Solution Video'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
}

export default AdminUpload;