"use client";

import { useState } from "react";
import { Clock, Plus, Trash2 } from "lucide-react";

const DAYS = [
  { key: "mon", label: "Segunda-feira" },
  { key: "tue", label: "Terça-feira" },
  { key: "wed", label: "Quarta-feira" },
  { key: "thu", label: "Quinta-feira" },
  { key: "fri", label: "Sexta-feira" },
  { key: "sat", label: "Sábado" },
  { key: "sun", label: "Domingo" },
];

interface OpeningHour {
  open: string;
  close: string;
  closed: boolean;
}

interface OpeningHours {
  [key: string]: OpeningHour;
}

interface OpeningHoursEditorProps {
  value: OpeningHours | null;
  onChange: (value: OpeningHours) => void;
}

export function OpeningHoursEditor({ value, onChange }: OpeningHoursEditorProps) {
  const defaultHours: OpeningHours = DAYS.reduce((acc, day) => {
    acc[day.key] = value?.[day.key] || { open: "08:00", close: "22:00", closed: false };
    return acc;
  }, {} as OpeningHours);

  const [hours, setHours] = useState<OpeningHours>(defaultHours);

  const handleUpdate = (day: string, field: keyof OpeningHour, val: string | boolean) => {
    const newHours = {
      ...hours,
      [day]: {
        ...hours[day],
        [field]: val,
      },
    };
    setHours(newHours);
    onChange(newHours);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-50 font-semibold mb-2">
        <Clock className="h-5 w-5" />
        Horários de Funcionamento
      </div>
      
      <div className="grid grid-cols-1 gap-3">
        {DAYS.map((day) => (
          <div 
            key={day.key} 
            className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 gap-4"
          >
            <span className="font-medium text-zinc-700 dark:text-zinc-300 w-32">{day.label}</span>
            
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={hours[day.key].closed}
                  onChange={(e) => handleUpdate(day.key, "closed", e.target.checked)}
                  className="rounded border-zinc-300 text-red-600 focus:ring-red-500"
                />
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Fechado</span>
              </label>

              {!hours[day.key].closed && (
                <div className="flex items-center gap-2">
                  <input 
                    type="time"
                    value={hours[day.key].open}
                    onChange={(e) => handleUpdate(day.key, "open", e.target.value)}
                    className="px-2 py-1 rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                  <span className="text-zinc-400">até</span>
                  <input 
                    type="time"
                    value={hours[day.key].close}
                    onChange={(e) => handleUpdate(day.key, "close", e.target.value)}
                    className="px-2 py-1 rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
