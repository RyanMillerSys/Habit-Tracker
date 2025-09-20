import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, BarChart3, Plus, Check, X } from 'lucide-react';

const HabitTracker = () => {
  const [currentView, setCurrentView] = useState('daily');
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem('habitEntries');
    return saved ? JSON.parse(saved) : {};
  });

  const habits = [
    // Health Pillar
    { id: 'sleep', name: 'Sleep Time', type: 'number', unit: 'hrs', pillar: 'Health', 
      scoring: { red: 7.30, amber: 7.59, green: 8 } },
    { id: 'sleepConsistency', name: 'Sleep Consistency', type: 'percentage', unit: '%', pillar: 'Health',
      scoring: { red: 44, amber: 56, green: 100 } },
    { id: 'gymProgress', name: 'Exercise Progressions', type: 'number', unit: '', pillar: 'Health',
      scoring: { red: 9, amber: 14, green: 15 } },
    { id: 'meditate', name: 'Meditation', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'supplements', name: 'Supplementation', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'journal', name: 'Journal', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'stretch', name: 'Stretch', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'steps', name: 'Steps', type: 'number', unit: 'k', pillar: 'Health',
      scoring: { red: 7500, amber: 9999, green: 10000 } },
    { id: 'morningSun', name: 'Morning Sunlight', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'eveningSun', name: 'Evening Sunlight', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'cardio', name: 'Cardio', type: 'number', unit: 'min', pillar: 'Health',
      scoring: { red: 30, amber: 59, green: 60 } },
    { id: 'screenTime', name: 'Screen Time', type: 'number', unit: 'min', pillar: 'Health', inverse: true,
      scoring: { red: 180, amber: 120, green: 119 } },
    { id: 'neck', name: 'Neck Exercises', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 1, amber: 2, green: 3 } },
    { id: 'forearms', name: 'Forearm Exercises', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 1, amber: 2, green: 3 } },
    { id: 'haircare', name: 'Haircare', type: 'count', unit: 'days', pillar: 'Health',
      scoring: { red: 0, amber: 1, green: 2 } },
    
    // Wealth Pillar
    { id: 'deepWork', name: 'Deep Work', type: 'number', unit: 'hrs', pillar: 'Wealth',
      scoring: { red: 7, amber: 10, green: 11 } },
    { id: 'visualize', name: 'Visualization', type: 'count', unit: 'days', pillar: 'Wealth',
      scoring: { red: 4, amber: 6, green: 7 } },
    { id: 'read', name: 'Reading', type: 'count', unit: 'days', pillar: 'Wealth',
      scoring: { red: 4, amber: 6, green: 7 } },
    
    // Relationships Pillar
    { id: 'family', name: 'Seen Family', type: 'count', unit: 'days', pillar: 'Relationships',
      scoring: { red: 0, amber: 0, green: 1 } },
    { id: 'friends', name: 'Seen Friends', type: 'count', unit: 'days', pillar: 'Relationships',
      scoring: { red: 0, amber: 0, green: 1 } },
    { id: 'phSessions', name: 'PH Sessions', type: 'count', unit: 'days', pillar: 'Relationships',
      scoring: { red: 4, amber: 6, green: 7 } }
  ];

  const today = new Date().toDateString();
  const todaysEntry = entries[today] || {};

  useEffect(() => {
    localStorage.setItem('habitEntries', JSON.stringify(entries));
  }, [entries]);

  const updateHabit = (habitId, value) => {
    setEntries(prev => ({
      ...prev,
      [today]: {
        ...prev[today],
        [habitId]: value
      }
    }));
  };

  const getWeeklyData = () => {
    const weekDays = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      weekDays.push(date.toDateString());
    }

    return habits.map(habit => {
      const weekData = weekDays.map(day => {
        const entry = entries[day];
        return entry ? entry[habit.id] : null;
      });

      let score = 0;
      let completedDays = 0;

      if (habit.type === 'count') {
        completedDays = weekData.filter(v => v === true).length;
        score = completedDays;
      } else if (habit.type === 'number') {
        const validEntries = weekData.filter(v => v !== null && v !== undefined && v !== '');
        if (validEntries.length > 0) {
          if (habit.id === 'sleep' || habit.id === 'sleepConsistency' || habit.id === 'screenTime') {
            score = validEntries.reduce((sum, v) => sum + Number(v), 0) / validEntries.length;
          } else {
            score = validEntries.reduce((sum, v) => sum + Number(v), 0);
          }
          completedDays = validEntries.length;
        }
      } else if (habit.type === 'percentage') {
        const validEntries = weekData.filter(v => v !== null && v !== undefined && v !== '');
        if (validEntries.length > 0) {
          score = validEntries.reduce((sum, v) => sum + Number(v), 0) / validEntries.length;
          completedDays = validEntries.length;
        }
      }

      const getStatus = () => {
        if (habit.type === 'count') {
          if (score >= habit.scoring.green) return 'green';
          if (score >= habit.scoring.amber) return 'amber';
          return 'red';
        } else if (habit.type === 'number' || habit.type === 'percentage') {
          if (habit.inverse) {
            if (score <= habit.scoring.green) return 'green';
            if (score <= habit.scoring.amber) return 'amber';
            return 'red';
          } else {
            if (score >= habit.scoring.green) return 'green';
            if (score >= habit.scoring.amber) return 'amber';
            return 'red';
          }
        }
        return 'red';
      };

      return {
        ...habit,
        score: Math.round(score * 100) / 100,
        completedDays,
        status: getStatus()
      };
    });
  };

  const DailyView = () => {
    const habitsByPillar = habits.reduce((acc, habit) => {
      if (!acc[habit.pillar]) acc[habit.pillar] = [];
      acc[habit.pillar].push(habit);
      return acc;
    }, {});

    const renderHabitInput = (habit) => {
      if (habit.type === 'count') {
        return (
          <div className="flex gap-2">
            <button
              onClick={() => updateHabit(habit.id, true)}
              className={`p-2 rounded-full transition-all ${
                todaysEntry[habit.id] === true 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-200 text-gray-600 hover:bg-green-100'
              }`}
            >
              <Check size={16} />
            </button>
            <button
              onClick={() => updateHabit(habit.id, false)}
              className={`p-2 rounded-full transition-all ${
                todaysEntry[habit.id] === false 
                  ? 'bg-red-500 text-white' 
                  : 'bg-gray-200 text-gray-600 hover:bg-red-100'
              }`}
            >
              <X size={16} />
            </button>
          </div>
        );
      } else {
        return (
          <div className="flex items-center gap-2">
            <input
              type="number"
              step={habit.type === 'percentage' ? '0.1' : '1'}
              value={todaysEntry[habit.id] || ''}
              onChange={(e) => updateHabit(habit.id, e.target.value)}
              className="w-20 px-3 py-1 border border-gray-300 rounded-md text-center"
              placeholder="0"
            />
            <span className="text-sm text-gray-500">{habit.unit}</span>
          </div>
        );
      }
    };

    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Habits</h2>
        
        {Object.entries(habitsByPillar).map(([pillar, pillarHabits]) => (
          <div key={pillar} className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">
              {pillar}
            </h3>
            {pillarHabits.map(habit => (
              <div key={habit.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-700">{habit.name}</span>
                  {renderHabitInput(habit)}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  const WeeklyView = () => {
    const weeklyData = getWeeklyData();
    const dataByPillar = weeklyData.reduce((acc, habit) => {
      if (!acc[habit.pillar]) acc[habit.pillar] = [];
      acc[habit.pillar].push(habit);
      return acc;
    }, {});
    
    const formatScore = (habit) => {
      if (habit.type === 'count') {
        return `${habit.score}/7 days`;
      } else if (habit.id === 'sleep' || habit.id === 'sleepConsistency' || habit.id === 'screenTime') {
        return `${habit.score.toFixed(1)}${habit.unit} avg`;
      } else {
        return `${habit.score}${habit.unit} total`;
      }
    };
    
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">This Week</h2>
        
        {Object.entries(dataByPillar).map(([pillar, pillarHabits]) => (
          <div key={pillar} className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">
              {pillar}
            </h3>
            {pillarHabits.map(habit => (
              <div key={habit.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-gray-700">{habit.name}</span>
                    <div className="text-sm text-gray-500 mt-1">
                      {formatScore(habit)}
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    habit.status === 'green' ? 'bg-green-100 text-green-800' :
                    habit.status === 'amber' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {habit.status === 'green' ? 'On Track' :
                     habit.status === 'amber' ? 'Close' : 'Behind'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  const NavigationBar = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
      <div className="flex justify-around">
        <button
          onClick={() => setCurrentView('daily')}
          className={`flex flex-col items-center py-2 px-4 rounded-lg transition-all ${
            currentView === 'daily' 
              ? 'bg-blue-100 text-blue-600' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Plus size={20} />
          <span className="text-xs mt-1">Daily</span>
        </button>
        <button
          onClick={() => setCurrentView('weekly')}
          className={`flex flex-col items-center py-2 px-4 rounded-lg transition-all ${
            currentView === 'weekly' 
              ? 'bg-blue-100 text-blue-600' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Calendar size={20} />
          <span className="text-xs mt-1">Weekly</span>
        </button>
        <button
          onClick={() => setCurrentView('trends')}
          className={`flex flex-col items-center py-2 px-4 rounded-lg transition-all ${
            currentView === 'trends' 
              ? 'bg-blue-100 text-blue-600' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <TrendingUp size={20} />
          <span className="text-xs mt-1">Trends</span>
        </button>
      </div>
    </div>
  );

  const TrendsView = () => (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Coming Soon</h2>
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 text-center">
        <BarChart3 size={48} className="mx-auto text-gray-400 mb-3" />
        <p className="text-gray-600">Monthly and quarterly trends will appear here once you have more data.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto">
        <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">Habit Tracker</h1>
          <p className="text-sm text-gray-600">{new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</p>
        </div>

        <div className="px-4 py-4 pb-20">
          {currentView === 'daily' && <DailyView />}
          {currentView === 'weekly' && <WeeklyView />}
          {currentView === 'trends' && <TrendsView />}
        </div>

        <NavigationBar />
      </div>
    </div>
  );
};

export default HabitTracker;