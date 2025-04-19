
import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Calendar as CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface DateTimePickerProps {
  value: Date | undefined
  onChange: (date: Date | undefined) => void
}

export function DateTimePicker({ value, onChange }: DateTimePickerProps) {
  const [selectedHour, setSelectedHour] = React.useState("12")
  const [selectedMinute, setSelectedMinute] = React.useState("00")

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      const newDate = new Date(date)
      newDate.setHours(parseInt(selectedHour), parseInt(selectedMinute))
      onChange(newDate)
    } else {
      onChange(undefined)
    }
  }

  const handleTimeChange = (hour: string, minute: string) => {
    setSelectedHour(hour)
    setSelectedMinute(minute)
    if (value) {
      const newDate = new Date(value)
      newDate.setHours(parseInt(hour), parseInt(minute))
      onChange(newDate)
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? format(value, "PPp") : <span>Selecione data e hora</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={handleDateSelect}
          initialFocus
          className="p-3 pointer-events-auto"
        />
        <div className="border-t p-3 space-x-2 flex">
          <Select
            value={selectedHour}
            onValueChange={(value) => handleTimeChange(value, selectedMinute)}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Hora" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 24 }, (_, i) => (
                <SelectItem key={i} value={i.toString().padStart(2, '0')}>
                  {i.toString().padStart(2, '0')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={selectedMinute}
            onValueChange={(value) => handleTimeChange(selectedHour, value)}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Minuto" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 60 }, (_, i) => (
                <SelectItem key={i} value={i.toString().padStart(2, '0')}>
                  {i.toString().padStart(2, '0')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PopoverContent>
    </Popover>
  )
}
