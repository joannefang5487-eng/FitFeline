import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Home, Calendar, Camera, Weight, Users, Settings, PlayCircle, Plus, Share2, Award, ChevronRight, Utensils, UserPlus, Palette, Shirt, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { CatAvatar } from './components/CatAvatar';
import { CameraModal } from './components/CameraModal';
import { MealLogModal } from './components/MealLogModal';
import { CatConfig, WeightEntry, Friend, FoodAnalysis, WorkoutVideo, CatVariant, CatAccessory, MealEntry } from './types';

// --- MOCK DATA ---
const MOCK_NEW_FRIENDS: Friend[] = [
  { id: '1', name: 'Sarah', avatarColor: '#fca5a5', caloriesConsumed: 1800, caloriesBurned: 450, rank: 1 },
  { id: '2', name: 'Mike', avatarColor: '#86efac', caloriesConsumed: 2100, caloriesBurned: 300, rank: 3 },
  { id: '3', name: 'Jessica', avatarColor: '#fdba74', caloriesConsumed: 1500, caloriesBurned: 400, rank: 2 },
];

// Updated to GrowWithJo PCOS friendly workouts (Low impact, walking, dance)
const WORKOUTS: WorkoutVideo[] = [
  { 
    id: '1', 
    title: '3 Miles Walking Workout (PCOS Friendly)', 
    duration: '45 min', 
    date: '2023-10-25', 
    url: 'https://www.youtube.com/watch?v=kYJkCqU19iM', 
    thumbnail: 'https://i.ytimg.com/vi/kYJkCqU19iM/hqdefault.jpg' 
  },
  { 
    id: '2', 
    title: 'Low Impact Full Body HIIT (No Jumping)', 
    duration: '20 min', 
    date: '2023-10-26', 
    url: 'https://www.youtube.com/watch?v=gC_L9qAHVJ8', 
    thumbnail: 'https://i.ytimg.com/vi/gC_L9qAHVJ8/hqdefault.jpg' 
  },
  { 
    id: '3', 
    title: 'Dance Party Workout (Cortisol Safe)', 
    duration: '15 min', 
    date: '2023-10-27', 
    url: 'https://www.youtube.com/watch?v=Q40q-i_9t9g', 
    thumbnail: 'https://i.ytimg.com/vi/Q40q-i_9t9g/hqdefault.jpg' 
  },
];

const INITIAL_WEIGHT_DATA: WeightEntry[] = [
  { date: 'Oct 1', weight: 65 },
  { date: 'Oct 8', weight: 64.5 },
  { date: 'Oct 15', weight: 64.2 },
  { date: 'Oct 22', weight: 63.8 },
];

// Accessory colors palette
const ACCESSORY_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#a855f7', '#f97316', '#1f2937'];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'calendar' | 'weight' | 'social'>('home');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isEditCatMode, setIsEditCatMode] = useState(false);
  const [isMealLogOpen, setIsMealLogOpen] = useState(false);
  
  // App State
  const [catConfig, setCatConfig] = useState<CatConfig>({
    name: 'Mochi',
    variant: 'white-odd-eye', 
    accessory: 'none',
    accessoryColor: '#3b82f6'
  });
  
  const [weightData, setWeightData] = useState<WeightEntry[]>(INITIAL_WEIGHT_DATA);
  const [userHeight, setUserHeight] = useState<number>(170); // cm
  // Removed standalone dailyCalories state to prevent sync issues
  const [dailyBurnout, setDailyBurnout] = useState(0); 
  const [friends, setFriends] = useState<Friend[]>([]);
  const [meals, setMeals] = useState<MealEntry[]>([]); 

  // Derived state for daily calories
  const dailyCalories = useMemo(() => {
    return meals.reduce((total, meal) => total + meal.calories, 0);
  }, [meals]);

  // Sound Effect Helper
  const playSound = useCallback((type: 'click' | 'pop' = 'click') => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'click') {
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else {
        // Pop sound for specialized actions
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch (e) {
      console.error("Audio play failed", e);
    }
  }, []);

  const handleNavClick = (view: typeof currentView) => {
    playSound();
    setCurrentView(view);
  };

  // Computed BMI for Cat Sizing
  const currentBmi = useMemo(() => {
    if (weightData.length === 0 || userHeight <= 0) return 22; // Default normal
    const currentWeight = weightData[weightData.length - 1].weight;
    const heightInMeters = userHeight / 100;
    return currentWeight / (heightInMeters * heightInMeters);
  }, [weightData, userHeight]);

  // Handlers
  const handleFoodLogged = (analysis: FoodAnalysis) => {
    playSound('pop');
    const newMeal: MealEntry = {
      ...analysis,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    setMeals(prev => [...prev, newMeal]);
    alert(`Yum! ${analysis.foodName} logged. +${analysis.calories} kcal`);
  };

  const handleManualCalories = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening log when clicking add button
    playSound();
    const caloriesStr = prompt("Enter calories manually:");
    if (caloriesStr && !isNaN(parseInt(caloriesStr))) {
      const cals = parseInt(caloriesStr);
      const newMeal: MealEntry = {
        foodName: 'Manual Entry',
        calories: cals,
        protein: 0,
        carbs: 0,
        fat: 0,
        description: 'Quick add',
        id: Date.now().toString(),
        timestamp: Date.now()
      };
      setMeals(prev => [...prev, newMeal]);
    }
  };

  const handleDeleteMeal = (id: string) => {
    playSound('click');
    setMeals(prev => prev.filter(meal => meal.id !== id));
  };

  const handleWeightAdd = (weight: number) => {
    playSound('pop');
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    setWeightData([...weightData, { date: today, weight }]);
  };

  const handleAddFriends = () => {
    playSound();
    if (friends.length === 0) {
      setFriends(MOCK_NEW_FRIENDS);
      alert("Friends added via mock invite link!");
    } else {
      alert("You have already added friends!");
    }
  };

  // --- SUB-COMPONENTS ---

  const HomeView = () => (
    <div className="flex flex-col h-full pt-6 px-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-bold text-sky-900">Hello!</h1>
          <p className="text-sky-700">Let's stay active today.</p>
        </div>
        <button 
          onClick={() => { playSound(); setIsEditCatMode(!isEditCatMode); }}
          className={`p-3 rounded-full shadow-sm transition-all active:scale-95 ${isEditCatMode ? 'bg-sky-400 text-white' : 'bg-white text-sky-600 hover:text-sky-800'}`}
          aria-label="Customize cat"
        >
          <Settings size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        {/* Cat Container with Embedded Controls */}
        <div className="relative mb-8">
           <div className="w-64 h-64 bg-white rounded-full shadow-[0_0_60px_-15px_rgba(186,230,253,0.6)] flex items-center justify-center transition-all duration-300">
             <CatAvatar config={catConfig} bmi={currentBmi} className="w-48 h-48" />
           </div>

           {/* Floating Accessory Panel - Near the Cat */}
           {isEditCatMode && (
             <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-6 z-30 w-72 bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-sky-100 p-4 animate-fade-in-up">
                <div className="flex justify-between items-center mb-3">
                   <h3 className="font-bold text-sky-800 text-sm">Style {catConfig.name}</h3>
                   <button onClick={() => setIsEditCatMode(false)} className="text-sky-400" aria-label="Close customization"><X size={16}/></button>
                </div>
                
                {/* Breed Selector - Compact */}
                <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
                  {(['tabby-orange', 'white-odd-eye', 'ragdoll', 'calico'] as CatVariant[]).map(variant => (
                    <button
                      key={variant}
                      onClick={() => { playSound(); setCatConfig({...catConfig, variant}); }}
                      className={`w-8 h-8 rounded-full flex-shrink-0 border-2 ${catConfig.variant === variant ? 'border-sky-500 bg-sky-100' : 'border-sky-100 bg-white'}`}
                      title={variant}
                      aria-label={`Select ${variant} breed`}
                    >
                      <div className="w-full h-full rounded-full" style={{backgroundColor: variant === 'tabby-orange' ? '#fdba74' : variant === 'ragdoll' ? '#5d4037' : variant === 'calico' ? '#f97316' : '#fff'}} />
                    </button>
                  ))}
                </div>

                {/* Accessory Selector */}
                <div className="flex items-center gap-2 mb-3">
                   <Shirt size={16} className="text-sky-400" />
                   <div className="flex gap-2 overflow-x-auto no-scrollbar">
                     {(['none', 'glasses', 'scarf', 'hoodie'] as CatAccessory[]).map(acc => (
                       <button
                         key={acc}
                         onClick={() => { playSound(); setCatConfig({...catConfig, accessory: acc}); }}
                         className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize border transition-all whitespace-nowrap ${
                           catConfig.accessory === acc 
                             ? 'bg-sky-400 text-white border-sky-400' 
                             : 'bg-white text-sky-400 border-sky-100'
                         }`}
                       >
                         {acc}
                       </button>
                     ))}
                   </div>
                </div>

                {/* Color Selector */}
                {catConfig.accessory !== 'none' && (
                  <div className="flex items-center gap-2">
                     <Palette size={16} className="text-sky-400" />
                     <div className="flex gap-2">
                       {ACCESSORY_COLORS.map(color => (
                         <button 
                           key={color} 
                           onClick={() => { playSound(); setCatConfig({...catConfig, accessoryColor: color}); }}
                           className={`w-5 h-5 rounded-full border ${catConfig.accessoryColor === color ? 'border-sky-600 scale-125' : 'border-transparent'}`}
                           style={{ backgroundColor: color }}
                           aria-label={`Select color ${color}`}
                         />
                       ))}
                     </div>
                  </div>
                )}
             </div>
           )}
        </div>

        <div className="w-full grid grid-cols-2 gap-4">
          <button 
            onClick={() => { playSound(); setIsMealLogOpen(true); }}
            className="bg-white p-4 rounded-2xl shadow-sm border border-sky-50 relative group cursor-pointer hover:bg-sky-50 transition-colors text-left"
            aria-label="Open meal log"
          >
             {/* Manual Calorie Add Button */}
             <div 
               role="button"
               tabIndex={0}
               onClick={handleManualCalories}
               className="absolute top-2 right-2 p-1.5 rounded-full bg-sky-100 text-sky-600 hover:bg-sky-200"
               aria-label="Quick add calories"
             >
               <Plus size={16} />
             </div>
            <div className="text-sky-600 text-xs font-bold uppercase mb-1 flex items-center gap-1">
              <Utensils size={12}/> Calories In
            </div>
            <div className="text-2xl font-bold text-sky-900">{dailyCalories}</div>
            <div className="text-xs text-sky-600">kcal today</div>
          </button>
          
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-sky-50">
            <div className="text-orange-500 text-xs font-bold uppercase mb-1">Burnout</div>
            <div className="text-2xl font-bold text-sky-900">{dailyBurnout}</div>
            <div className="text-xs text-sky-600">kcal burned</div>
          </div>
        </div>
      </div>
    </div>
  );

  const CalendarViewComp = () => {
    // Generate real dates centered around today
    const calendarDays = useMemo(() => {
      const today = new Date();
      const days = [];
      // Generate 7 days: 3 before today, today, 3 after today
      for (let i = -3; i <= 3; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        days.push(d);
      }
      return days;
    }, []);

    const isToday = (date: Date) => {
      const today = new Date();
      return date.getDate() === today.getDate() && 
             date.getMonth() === today.getMonth() && 
             date.getFullYear() === today.getFullYear();
    };

    return (
      <div className="h-full pt-6 px-6 overflow-y-auto pb-24">
        <h1 className="text-2xl font-bold text-sky-900 mb-6">Workout Plan</h1>
        
        {/* Real-time Mini Calendar Strip */}
        <div className="flex justify-between mb-8 overflow-x-auto gap-2 pb-2">
          {calendarDays.map((day, i) => {
             const active = isToday(day);
             return (
              <div 
                key={day.toISOString()} 
                className={`flex flex-col items-center justify-center min-w-[3rem] h-16 rounded-2xl transition-colors ${
                  active 
                    ? 'bg-sky-400 text-white shadow-lg shadow-sky-200 scale-105' 
                    : 'bg-white text-sky-600 border border-sky-50'
                }`}
                aria-label={active ? "Today" : undefined}
              >
                <span className="text-xs font-bold uppercase opacity-80">{day.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                <span className="text-lg font-bold">{day.getDate()}</span>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <h2 className="text-sky-800 font-bold text-lg mb-2">Recommended for Today</h2>
          {WORKOUTS.map(video => (
            <a 
              key={video.id} 
              href={video.url} 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={() => playSound()}
              className="block group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              aria-label={`Watch workout: ${video.title}`}
            >
              <div className="relative h-40">
                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center group-hover:bg-black/10 transition-colors">
                  <PlayCircle className="text-white/90 w-12 h-12" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md">
                  {video.duration}
                </div>
              </div>
              <div className="p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sky-900">{video.title}</h3>
                  <p className="text-xs text-sky-600">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>
                </div>
                <ChevronRight className="text-sky-300" />
              </div>
            </a>
          ))}
          
          <button 
            onClick={() => playSound()}
            className="w-full py-4 border-2 border-dashed border-sky-200 rounded-3xl text-sky-600 font-bold flex items-center justify-center gap-2 hover:bg-sky-50"
          >
            <Plus size={20} />
            Add Workout Video
          </button>
        </div>
      </div>
    );
  };

  const WeightViewComp = () => {
    const [inputWeight, setInputWeight] = useState('');
    const [inputHeight, setInputHeight] = useState(userHeight.toString());
    
    return (
      <div className="h-full pt-6 px-6 overflow-y-auto pb-24">
        <h1 className="text-2xl font-bold text-sky-900 mb-6">Weight Journey</h1>
        
        <div className="bg-white p-6 rounded-3xl shadow-sm mb-6 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightData}>
              <defs>
                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{ stroke: '#bae6fd', strokeWidth: 2 }} 
              />
              <Area type="monotone" dataKey="weight" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <div className="flex gap-4 mb-6">
           <div className="flex-1 bg-white p-4 rounded-3xl shadow-sm">
             <div className="text-xs text-sky-600 font-bold uppercase mb-1">Current BMI</div>
             <div className="text-2xl font-bold text-sky-900">{currentBmi.toFixed(1)}</div>
             <div className="text-xs text-sky-600">
               {currentBmi < 18.5 ? 'Underweight' : currentBmi < 25 ? 'Normal' : 'Overweight'}
             </div>
           </div>
           
           <div className="flex-1 bg-white p-4 rounded-3xl shadow-sm">
             <label htmlFor="height-input" className="text-xs text-sky-600 font-bold uppercase mb-1 block">Height (cm)</label>
             <input 
               id="height-input"
               type="number"
               value={inputHeight}
               onChange={(e) => {
                 setInputHeight(e.target.value);
                 const h = parseFloat(e.target.value);
                 if(h > 0) setUserHeight(h);
               }}
               className="w-full text-xl font-bold text-sky-900 bg-transparent outline-none border-b border-sky-100 focus:border-sky-400"
             />
           </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm">
          <h3 className="font-bold text-sky-900 mb-4">Log Today's Weight</h3>
          {/* Changed layout to prevent button overflow "over the border" */}
          <div className="flex flex-col gap-4">
            <input 
              type="number" 
              placeholder="0.0 kg"
              value={inputWeight}
              onChange={(e) => setInputWeight(e.target.value)}
              className="w-full bg-sky-50 border-none rounded-2xl p-4 text-xl font-bold text-sky-900 placeholder-sky-200 focus:ring-2 focus:ring-sky-200 outline-none"
              aria-label="Enter weight in kg"
            />
            <button 
              onClick={() => {
                if(inputWeight) {
                  playSound('pop');
                  handleWeightAdd(parseFloat(inputWeight));
                  setInputWeight('');
                }
              }}
              className="w-full bg-sky-400 text-white rounded-2xl py-4 font-bold shadow-lg shadow-sky-200 hover:bg-sky-500 active:scale-95 transition-all"
            >
              Save Entry
            </button>
          </div>
        </div>
      </div>
    );
  };

  const SocialViewComp = () => (
    <div className="h-full pt-6 px-6 overflow-y-auto pb-24">
      <div className="flex justify-between items-end mb-6">
        <h1 className="text-2xl font-bold text-sky-900">Leaderboard</h1>
        <div className="bg-sky-100 text-sky-600 px-3 py-1 rounded-full text-xs font-bold">
          Code: #SKY23
        </div>
      </div>

      <div className="bg-gradient-to-r from-sky-400 to-sky-500 rounded-3xl p-6 text-white shadow-lg shadow-sky-200 mb-8 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="font-bold text-lg mb-1">Invite Friends</h2>
          <p className="text-sky-100 text-sm mb-4">Compete and track progress together!</p>
          <button 
            onClick={handleAddFriends}
            className="bg-white text-sky-500 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 active:scale-95 transition-transform"
          >
            {friends.length === 0 ? (
              <>
                <UserPlus size={16} />
                Add Friends
              </>
            ) : (
              <>
                <Share2 size={16} />
                Share Link
              </>
            )}
          </button>
        </div>
        <Users className="absolute -bottom-4 -right-4 text-white opacity-20 w-32 h-32" />
      </div>

      <div className="space-y-4">
        {friends.length === 0 ? (
          <div className="text-center py-10 opacity-60">
            <p className="text-sky-800 font-medium">No friends yet.</p>
            <p className="text-sm text-sky-600">Invite them to see who burns the most!</p>
          </div>
        ) : (
          friends.sort((a,b) => b.caloriesBurned - a.caloriesBurned).map((friend, index) => (
            <div key={friend.id} className="bg-white p-4 rounded-3xl shadow-sm flex items-center gap-4">
              <div className="font-bold text-sky-300 w-6 text-center">{index + 1}</div>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: friend.avatarColor }} aria-hidden="true">
                {friend.name[0]}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sky-900">{friend.name}</h3>
                <div className="flex gap-3 text-xs">
                  <span className="text-sky-600">In: {friend.caloriesConsumed}</span>
                  <span className="text-orange-500">Burn: {friend.caloriesBurned}</span>
                </div>
              </div>
              {index === 0 && <Award className="text-yellow-400 fill-current" aria-label="First place" />}
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full bg-pastel-bg flex flex-col max-w-lg mx-auto overflow-hidden relative shadow-2xl">
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden" role="main">
        {currentView === 'home' && <HomeView />}
        {currentView === 'calendar' && <CalendarViewComp />}
        {currentView === 'weight' && <WeightViewComp />}
        {currentView === 'social' && <SocialViewComp />}
      </main>

      {/* Floating Action Button (Camera) */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20">
        <button 
          onClick={() => { playSound('pop'); setIsCameraOpen(true); }}
          className="w-16 h-16 bg-sky-400 rounded-full flex items-center justify-center text-white shadow-xl shadow-sky-300 hover:scale-110 transition-transform hover:bg-sky-500 border-4 border-white"
          aria-label="Open Camera"
        >
          <Camera size={32} />
        </button>
      </div>

      {/* Bottom Navigation */}
      <nav className="h-20 bg-white rounded-t-[2.5rem] shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)] flex items-center justify-between px-8 relative z-10" role="navigation">
        <button 
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'home' ? 'text-sky-500' : 'text-slate-300 hover:text-sky-400'}`}
          aria-label="Home"
          aria-current={currentView === 'home' ? 'page' : undefined}
        >
          <Home size={24} strokeWidth={currentView === 'home' ? 3 : 2} />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        
        <button 
          onClick={() => handleNavClick('calendar')}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'calendar' ? 'text-sky-500' : 'text-slate-300 hover:text-sky-400'}`}
          aria-label="Workout Plan"
          aria-current={currentView === 'calendar' ? 'page' : undefined}
        >
          <Calendar size={24} strokeWidth={currentView === 'calendar' ? 3 : 2} />
          <span className="text-[10px] font-bold">Plan</span>
        </button>

        {/* Spacer for FAB */}
        <div className="w-12" aria-hidden="true" />

        <button 
          onClick={() => handleNavClick('weight')}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'weight' ? 'text-sky-500' : 'text-slate-300 hover:text-sky-400'}`}
          aria-label="Weight Tracker"
          aria-current={currentView === 'weight' ? 'page' : undefined}
        >
          <Weight size={24} strokeWidth={currentView === 'weight' ? 3 : 2} />
          <span className="text-[10px] font-bold">Weight</span>
        </button>
        
        <button 
          onClick={() => handleNavClick('social')}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'social' ? 'text-sky-500' : 'text-slate-300 hover:text-sky-400'}`}
          aria-label="Social Leaderboard"
          aria-current={currentView === 'social' ? 'page' : undefined}
        >
          <Users size={24} strokeWidth={currentView === 'social' ? 3 : 2} />
          <span className="text-[10px] font-bold">Social</span>
        </button>
      </nav>

      {/* Camera Modal Overlay */}
      <CameraModal 
        isOpen={isCameraOpen} 
        onClose={() => setIsCameraOpen(false)} 
        onSave={handleFoodLogged}
      />

      {/* Meal Log Modal */}
      <MealLogModal 
        isOpen={isMealLogOpen}
        onClose={() => setIsMealLogOpen(false)}
        meals={meals}
        onDelete={handleDeleteMeal}
      />
    </div>
  );
};

export default App;