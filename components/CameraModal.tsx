import React, { useState, useRef } from 'react';
import { Camera, X, Check, Loader2, Utensils } from 'lucide-react';
import { analyzeFoodImage } from '../services/geminiService';
import { FoodAnalysis } from '../types';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FoodAnalysis) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onSave }) => {
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setLoading(true);
        try {
          const result = await analyzeFoodImage(base64);
          setAnalysis(result);
        } catch (error) {
          console.error(error);
          alert("Failed to analyze food. Please try again.");
          setImagePreview(null);
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const reset = () => {
    setImagePreview(null);
    setAnalysis(null);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-900/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        <div className="p-4 flex justify-between items-center border-b border-sky-100">
          <h2 id="modal-title" className="text-xl font-bold text-sky-800 flex items-center gap-2">
            <Utensils size={20} />
            Food Scanner
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-sky-50 rounded-full text-sky-600" aria-label="Close scanner">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col items-center">
          {!imagePreview ? (
            <div className="flex flex-col items-center gap-6 py-10">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-40 h-40 bg-sky-100 rounded-full flex items-center justify-center cursor-pointer hover:bg-sky-200 transition-colors shadow-inner"
                aria-label="Take a photo or upload an image"
              >
                <Camera size={48} className="text-sky-500" />
              </button>
              <p className="text-sky-600 font-medium">Tap to snap your meal</p>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                capture="environment" 
                className="hidden" 
                onChange={handleFileChange}
                aria-hidden="true"
              />
            </div>
          ) : (
            <div className="w-full flex flex-col gap-4">
              <div className="relative w-full aspect-square bg-black rounded-2xl overflow-hidden shadow-md">
                <img src={imagePreview} alt="Captured food preview" className="w-full h-full object-cover opacity-80" />
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40" role="status" aria-live="polite">
                    <div className="flex flex-col items-center text-white">
                      <Loader2 size={40} className="animate-spin mb-2" />
                      <span className="font-semibold tracking-wide">Analyzing nutrients...</span>
                    </div>
                  </div>
                )}
              </div>

              {analysis && (
                <div className="bg-sky-50 rounded-2xl p-5 border border-sky-100 animate-fade-in-up">
                  <h3 className="text-xl font-bold text-sky-900 mb-1">{analysis.foodName}</h3>
                  <p className="text-sm text-sky-600 italic mb-4">{analysis.description}</p>
                  
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white p-3 rounded-xl shadow-sm text-center">
                      <div className="text-xs text-sky-400 font-bold uppercase">Calories</div>
                      <div className="text-lg font-bold text-sky-800">{analysis.calories}</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-sm text-center">
                      <div className="text-xs text-sky-400 font-bold uppercase">Protein</div>
                      <div className="text-lg font-bold text-sky-800">{analysis.protein}g</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-sm text-center">
                      <div className="text-xs text-sky-400 font-bold uppercase">Carbs</div>
                      <div className="text-lg font-bold text-sky-800">{analysis.carbs}g</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-sm text-center">
                      <div className="text-xs text-sky-400 font-bold uppercase">Fat</div>
                      <div className="text-lg font-bold text-sky-800">{analysis.fat}g</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={reset} className="flex-1 py-3 rounded-xl border border-sky-200 text-sky-600 font-semibold hover:bg-sky-100">
                      Retake
                    </button>
                    <button 
                      onClick={() => {
                        onSave(analysis);
                        onClose();
                        reset();
                      }}
                      className="flex-1 py-3 rounded-xl bg-sky-400 text-white font-bold shadow-lg shadow-sky-200 hover:bg-sky-500 flex items-center justify-center gap-2"
                    >
                      <Check size={20} />
                      Log Meal
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};