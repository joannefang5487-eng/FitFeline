import React from 'react';
import { X, Utensils, Clock, Trash2 } from 'lucide-react';
import { MealEntry } from '../types';

interface MealLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  meals: MealEntry[];
  onDelete: (id: string) => void;
}

export const MealLogModal: React.FC<MealLogModalProps> = ({ isOpen, onClose, meals, onDelete }) => {
  if (!isOpen) return null;

  const totalCals = meals.reduce((acc, curr) => acc + curr.calories, 0);
  const totalProtein = meals.reduce((acc, curr) => acc + curr.protein, 0);
  const totalCarbs = meals.reduce((acc, curr) => acc + curr.carbs, 0);
  const totalFat = meals.reduce((acc, curr) => acc + curr.fat, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-sky-900/30 backdrop-blur-sm p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="log-title">
      <div className="bg-white w-full max-w-md h-[80vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-sky-100 flex justify-between items-center bg-sky-50/50 rounded-t-3xl">
          <div>
             <h2 id="log-title" className="text-xl font-bold text-sky-900 flex items-center gap-2">
               <Utensils size={20} className="text-sky-500"/>
               Daily Log
             </h2>
             <p className="text-xs text-sky-500 font-medium">Today's Nutrition</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-sky-100 rounded-full text-sky-400 transition-colors" aria-label="Close log">
            <X size={24} />
          </button>
        </div>

        {/* Stats Summary */}
        <div className="p-4 grid grid-cols-4 gap-2 border-b border-sky-50">
          <div className="bg-orange-50 p-2 rounded-xl text-center">
             <div className="text-[10px] font-bold text-orange-400 uppercase">Kcal</div>
             <div className="font-bold text-orange-900">{totalCals}</div>
          </div>
          <div className="bg-blue-50 p-2 rounded-xl text-center">
             <div className="text-[10px] font-bold text-blue-400 uppercase">Prot</div>
             <div className="font-bold text-blue-900">{totalProtein}g</div>
          </div>
          <div className="bg-green-50 p-2 rounded-xl text-center">
             <div className="text-[10px] font-bold text-green-400 uppercase">Carb</div>
             <div className="font-bold text-green-900">{totalCarbs}g</div>
          </div>
          <div className="bg-yellow-50 p-2 rounded-xl text-center">
             <div className="text-[10px] font-bold text-yellow-400 uppercase">Fat</div>
             <div className="font-bold text-yellow-900">{totalFat}g</div>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {meals.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-sky-300 gap-2 opacity-60">
               <Utensils size={48} />
               <p>No meals logged yet today.</p>
            </div>
          ) : (
            meals.slice().reverse().map((meal) => (
              <div key={meal.id} className="bg-white border border-sky-100 p-4 rounded-2xl shadow-sm flex justify-between items-center group">
                <div>
                   <div className="flex items-center gap-2 mb-1">
                     <span className="font-bold text-sky-900">{meal.foodName}</span>
                     <span className="text-[10px] bg-sky-100 text-sky-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                       <Clock size={10} />
                       {new Date(meal.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </span>
                   </div>
                   <div className="text-xs text-sky-500 flex gap-2">
                      <span>P: {meal.protein}g</span>
                      <span>C: {meal.carbs}g</span>
                      <span>F: {meal.fat}g</span>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="text-right">
                      <div className="text-lg font-bold text-sky-600">{meal.calories}</div>
                      <div className="text-[10px] text-sky-400">kcal</div>
                   </div>
                   <button 
                     onClick={() => onDelete(meal.id)}
                     className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                     title="Delete meal"
                     aria-label={`Delete ${meal.foodName}`}
                   >
                     <Trash2 size={18} />
                   </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};