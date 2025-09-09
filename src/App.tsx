// src/App.tsx

import React, { useState } from 'react';
import axios from 'axios';
import { Upload, Download, FileText, CheckCircle, Loader2 } from 'lucide-react';
import './index.css';

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string>("Select a Parquet file to convert.");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setMessage(`File selected: ${file.name}`);
    } else {
      setSelectedFile(null);
      setMessage("No file selected.");
    }
  };

  const onConvert = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first.");
      return;
    }

    setIsLoading(true);
    setMessage("Uploading and converting...");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post("https://fastapi-converter-182178593652.us-central1.run.app/convert/", formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        responseType: 'arraybuffer'
      });

      const blob = new Blob([response.data], { type: 'application/jsonlines' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `converted_data.jsonl`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setMessage("Conversion successful! File is ready for download.");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const decoder = new TextDecoder();
        const errorMessage = decoder.decode(error.response.data);
        try {
          const errorJson = JSON.parse(errorMessage);
          setMessage(`Failed: ${errorJson.detail}`);
        } catch {
          setMessage(`Failed: An unknown server error occurred.`);
        }
      } else {
        setMessage(`Failed: ${error instanceof Error ? error.message : "An unexpected error occurred."}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-screen font-sans p-8">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-transparent p-8">
        
        {/* Header */}
        <h1 className="mb-2 text-2xl font-bold text-gray-800">Parquet to JSONL</h1>
        <p className="mb-6 text-sm text-gray-500">
          Convert your Parquet files quickly and easily.
        </p>

        {/* Input & Button */}
        <div className="flex flex-col items-center space-y-4">
          <label htmlFor="file-upload" className="w-full">
            <div className="flex flex-col items-center justify-center cursor-pointer rounded-xl border border-dashed border-gray-300 p-6 transition hover:border-blue-500">
              <Upload className="h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm font-medium text-gray-600 text-center">
                Click to upload or drag & drop
              </p>
            </div>
            <input 
              id="file-upload" 
              type="file" 
              className="hidden" 
              onChange={onFileChange} 
              accept=".parquet"
            />
          </label>
          
          <div className="w-full">
            {selectedFile && (
              <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center min-w-0">
                  <FileText className="h-5 w-5 text-gray-500 mr-2 flex-shrink-0" />
                  <span className="truncate text-sm font-medium text-gray-700">
                    {selectedFile.name}
                  </span>
                </div>
                <CheckCircle className="h-5 w-5 text-green-500 ml-auto flex-shrink-0" />
              </div>
            )}
          </div>

          <button
            onClick={onConvert}
            disabled={isLoading || !selectedFile}
            className={`w-full rounded-lg px-6 py-3 font-semibold transition ${
              isLoading || !selectedFile 
                ? 'cursor-not-allowed bg-[#E4E4E2] text-gray-500' 
                : 'bg-[#E4E4E2] hover:bg-[#D4D4D2] text-gray-800'
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Loader2 className="animate-spin mr-2" />
                Converting...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <Download className="mr-2 h-5 w-5" />
                Start Conversion
              </div>
            )}
          </button>
        </div>

        {/* Status Message */}
        <p className="mt-6 text-sm text-gray-500">{message}</p>
        
      </div>
    </div>
  );
}

export default App;