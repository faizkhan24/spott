/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useState, useMemo, forwardRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { State, City } from "country-state-city";
import {
  CalendarIcon, Loader2, ImagePlus,
  MapPin, Clock, Users, Tag, AlignLeft, Ticket,
} from "lucide-react";
import { useConvexMutation } from "@/hooks/use-convex-query";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

import {
  Popover, PopoverTrigger, PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import UnsplashImagePicker from "@/components/unsplash-image-picker";
import AIEventCreator from "./_components/ai-event-creator";
import { CATEGORIES } from "@/lib/data";
import Image from "next/image";

/* ── schema ── */
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const eventSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  category: z.string().min(1, "Please select a category"),
  startDate: z.date({ required_error: "Start date is required" }),
  endDate: z.date({ required_error: "End date is required" }),
  startTime: z.string().regex(timeRegex, "Start time must be HH:MM"),
  endTime: z.string().regex(timeRegex, "End time must be HH:MM"),
  locationType: z.enum(["physical", "online"]).default("physical"),
  venue: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  address: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  ticketType: z.enum(["free", "paid"]).default("free"),
  ticketPrice: z.number().optional(),
  coverImage: z.string().optional(),
  themeColor: z.string().default("#6366f1"),
});

/* ── color presets ── */
const COLOR_PRESETS = [
  { color: "#6366f1", label: "Indigo" },
  { color: "#ec4899", label: "Pink" },
  { color: "#f59e0b", label: "Amber" },
  { color: "#10b981", label: "Emerald" },
  { color: "#3b82f6", label: "Blue" },
  { color: "#8b5cf6", label: "Violet" },
  { color: "#ef4444", label: "Red" },
  { color: "#14b8a6", label: "Teal" },
];

/* ── hex → r,g,b string ── */
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
}

/* ────────────────────────────────────────
   SectionCard — uses CSS var for color
──────────────────────────────────────── */
function SectionCard({ icon: Icon, title, children }) {
  return (
    <div
      className="
        rounded-2xl p-6
        bg-white/[0.04]
        border border-[rgba(var(--tc),0.2)]
        transition-all duration-200
        focus-within:border-[rgba(var(--tc),0.55)]
        focus-within:shadow-[0_0_0_3px_rgba(var(--tc),0.12)]
      "
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-[rgba(var(--tc),0.18)]">
          <Icon size={14} className="text-[rgb(var(--tc))]" />
        </div>
        <span className="font-mono text-[10px] tracking-[0.13em] uppercase font-medium text-[rgb(var(--tc))]">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

/* ────────────────────────────────────────
   ThemeInput — focus ring uses CSS var
──────────────────────────────────────── */
const ThemeInput = forwardRef(function ThemeInput({ className, ...props }, ref) {
  return (
    <Input
      ref={ref}
      {...props}
      className={`
        bg-white/5 border-white/10 text-white placeholder:text-white/25
        focus-visible:ring-[rgba(var(--tc),0.3)]
        focus-visible:border-[rgb(var(--tc))]
        transition-all
        ${className ?? ""}
      `}
    />
  );
});

/* ────────────────────────────────────────
   Main page
──────────────────────────────────────── */
export default function CreateEventPage() {
  const router = useRouter();
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [hoveredColor, setHoveredColor] = useState(null);

  const { mutate: createEvent, isLoading } = useConvexMutation(api.events.createEvent);

  const {
    register, handleSubmit, watch, setValue, control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      locationType: "physical",
      ticketType: "free",
      capacity: 50,
      themeColor: "#6366f1",
      category: "", state: "", city: "",
      startTime: "", endTime: "",
    },
  });

  const themeColor = watch("themeColor");
  const ticketType  = watch("ticketType");
  const selectedState = watch("state");
  const startDate   = watch("startDate");
  const endDate     = watch("endDate");
  const coverImage  = watch("coverImage");

  const rgb = hexToRgb(themeColor); // "r g b" — space-separated for CSS

  const indianStates = useMemo(() => State.getStatesOfCountry("IN"), []);
  const cities = useMemo(() => {
    if (!selectedState) return [];
    const st = indianStates.find((s) => s.name === selectedState);
    return st ? City.getCitiesOfState("IN", st.isoCode) : [];
  }, [selectedState, indianStates]);

  const combineDateTime = (date, time) => {
    if (!date || !time) return null;
    const [hh, mm] = time.split(":").map(Number);
    const d = new Date(date);
    d.setHours(hh, mm, 0, 0);
    return d;
  };

  const onSubmit = async (data) => {
    const start = combineDateTime(data.startDate, data.startTime);
    const end   = combineDateTime(data.endDate,   data.endTime);
    if (!start || !end) { toast.error("Please select both date and time."); return; }
    if (end <= start)   { toast.error("End must be after start."); return; }
    try {
      await createEvent({
        title: data.title, description: data.description,
        category: data.category, tags: [data.category],
        startDate: start.getTime(), endDate: end.getTime(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        locationType: data.locationType,
        venue: data.venue || undefined, address: data.address || undefined,
        city: data.city, state: data.state || undefined, country: "India",
        capacity: data.capacity, ticketType: data.ticketType,
        ticketPrice: data.ticketPrice || undefined,
        coverImage: data.coverImage || undefined,
        themeColor: data.themeColor,
      });
      toast.success("Event created! 🎉");
      router.push("/my-events");
    } catch (e) {
      toast.error(e.message || "Failed to create event");
    }
  };

  const handleAIGenerate = (d) => {
    setValue("title", d.title);
    setValue("description", d.description);
    setValue("category", d.category);
    setValue("capacity", d.suggestedCapacity);
    setValue("ticketType", d.suggestedTicketType);
    toast.success("Event details filled! Customize as needed.");
  };

  /* ── Select trigger shared style ── */
  const selectTriggerCls = `
    h-11 bg-white/5 border border-[rgba(var(--tc),0.25)] text-white
    data-[placeholder]:text-white/30 font-sans text-sm
    focus:ring-[rgba(var(--tc),0.3)] focus:border-[rgb(var(--tc))]
    transition-all
  `;
  const selectContentCls = "bg-[#111118] border border-white/10 rounded-xl";
  const selectItemCls    = "text-white font-sans focus:bg-white/10 focus:text-white";

  return (
    /*
      Single inline style to set --tc (theme color as "r g b").
      Every child uses var(--tc) — no other inline styles needed.
    */
    <div
      className="min-h-screen bg-[#080810] text-white pb-20 relative overflow-hidden font-sans"
      style={{ "--tc": rgb }}
    >
      {/* Ambient blobs — purely decorative, one-time inline is fine here */}
      <div
        className="fixed -top-44 -left-44 w-[700px] h-[700px] rounded-full pointer-events-none z-0 transition-all duration-700"
        style={{ background: `radial-gradient(circle, rgba(${themeColor.replace('#','').match(/.{2}/g).map(x=>parseInt(x,16)).join(',')},0.35) 0%, transparent 70%)` }}
      />
      <div
        className="fixed -bottom-48 -right-44 w-[620px] h-[620px] rounded-full pointer-events-none z-0 transition-all duration-700"
        style={{ background: `radial-gradient(circle, rgba(${themeColor.replace('#','').match(/.{2}/g).map(x=>parseInt(x,16)).join(',')},0.22) 0%, transparent 70%)` }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-12">

        {/* ── Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-5 mb-12">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.18em] uppercase mb-2.5 text-[rgb(var(--tc))]">
              <span className="w-1.5 h-1.5 rounded-full bg-[rgb(var(--tc))] shadow-[0_0_8px_rgb(var(--tc))]" />
              New Event
            </p>
            <h1 className="font-display text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight bg-gradient-to-br from-white to-white/40 bg-clip-text text-transparent">
              Create an<br />Experience
            </h1>
          </div>
          <div className="pt-1.5 [&_button]:bg-white/[0.06] [&_button]:border [&_button]:border-white/[0.12] [&_button]:text-white/75 [&_button]:rounded-xl [&_button]:text-sm [&_button:hover]:bg-white/10 [&_button:hover]:text-white">
            <AIEventCreator onEventGenerated={handleAIGenerate} />
          </div>
        </div>

        {/* ── Form grid ── */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid md:grid-cols-[280px_1fr] gap-5 items-start">

            {/* ── LEFT col ── */}
            <div className="flex flex-col gap-4 md:sticky md:top-6">

              {/* Cover image */}
              <div
                onClick={() => setShowImagePicker(true)}
                className="
                  aspect-[3/4] rounded-2xl overflow-hidden relative
                  bg-white/[0.04] cursor-pointer group
                  border border-[rgba(var(--tc),0.35)]
                  shadow-[0_0_40px_rgba(var(--tc),0.2),0_0_100px_rgba(var(--tc),0.08)]
                  hover:border-white/20 transition-all duration-300
                "
              >
                {coverImage ? (
                  <Image src={coverImage} alt="Cover" fill className="object-cover" priority />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                    <div className="w-13 h-13 rounded-[14px] flex items-center justify-center bg-[rgba(var(--tc),0.15)] border border-[rgba(var(--tc),0.3)]">
                      <ImagePlus size={20} className="text-[rgb(var(--tc))]" />
                    </div>
                    <span className="font-mono text-[11px] tracking-wide text-white/30">
                      Add cover image
                    </span>
                  </div>
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <ImagePlus size={24} className="text-white" />
                  <span className="text-sm font-medium text-white">
                    {coverImage ? "Change image" : "Add image"}
                  </span>
                </div>
              </div>

              {/* Color picker */}
              <div className="rounded-2xl p-5 bg-[rgba(var(--tc),0.1)] border border-[rgba(var(--tc),0.3)] transition-all duration-500">
                <p className="font-mono text-[10px] tracking-[0.13em] uppercase font-medium text-[rgb(var(--tc))] mb-3.5">
                  Theme Color
                </p>
                <div className="flex flex-wrap gap-2.5 mb-3.5">
                  {COLOR_PRESETS.map(({ color, label }) => {
                    const isActive = themeColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        title={label}
                        onMouseEnter={() => setHoveredColor(color)}
                        onMouseLeave={() => setHoveredColor(null)}
                        onClick={() => setValue("themeColor", color)}
                        className="w-7 h-7 rounded-full border-[3px] transition-all duration-150 hover:scale-125 flex-shrink-0"
                        style={{
                          backgroundColor: color,
                          borderColor: isActive ? "#fff" : "transparent",
                          boxShadow: isActive ? `0 0 0 3px ${color}55, 0 0 14px ${color}88` : "none",
                        }}
                      />
                    );
                  })}
                </div>
                {/* Swatch preview */}
                <div className="flex items-center gap-2.5 px-3 py-2 bg-white/5 rounded-lg border border-white/[0.08]">
                  <div
                    className="w-4 h-4 rounded-[4px] flex-shrink-0 transition-all duration-300"
                    style={{ backgroundColor: hoveredColor || themeColor }}
                  />
                  <span className="font-mono text-[11px] text-white/50">
                    {hoveredColor || themeColor}
                  </span>
                </div>
              </div>
            </div>

            {/* ── RIGHT col ── */}
            <div className="flex flex-col gap-3.5">

              {/* Title */}
              <div
                className="
                  rounded-2xl p-6 bg-white/[0.04]
                  border border-[rgba(var(--tc),0.25)]
                  focus-within:border-[rgba(var(--tc),0.6)]
                  focus-within:shadow-[0_0_0_3px_rgba(var(--tc),0.15)]
                  transition-all duration-200
                "
              >
                <Textarea
                  {...register("title")}
                  placeholder="What's the event called?"
                  rows={2}
                  className="
                    bg-transparent border-none p-0 resize-none
                    text-2xl md:text-3xl font-bold tracking-tight leading-snug
                    text-white placeholder:text-white/20
                    focus-visible:ring-0 focus-visible:ring-offset-0
                  "
                />
                {errors.title && (
                  <p className="mt-1.5 text-[11px] text-red-400 font-mono">{errors.title.message}</p>
                )}
              </div>

              {/* Date & Time */}
              <SectionCard icon={Clock} title="Date & Time">
                <div className="grid grid-cols-2 gap-4">
                  {/* Start */}
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] tracking-widest uppercase text-white/30">Start</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between h-11 bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white hover:border-white/20"
                        >
                          <span className={startDate ? "text-white" : "text-white/30"}>
                            {startDate ? format(startDate, "MMM d, yyyy") : "Pick a date"}
                          </span>
                          <CalendarIcon size={13} className="text-white/40" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="p-0 bg-[#111118] border-white/10 rounded-2xl">
                        <Calendar mode="single" selected={startDate} onSelect={(d) => setValue("startDate", d)} />
                      </PopoverContent>
                    </Popover>
                    <ThemeInput
                      type="time"
                      className="font-mono text-sm"
                      {...register("startTime")}
                    />
                    {(errors.startDate || errors.startTime) && (
                      <p className="text-[11px] text-red-400 font-mono">
                        {errors.startDate?.message || errors.startTime?.message}
                      </p>
                    )}
                  </div>

                  {/* End */}
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] tracking-widest uppercase text-white/30">End</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between h-11 bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white hover:border-white/20"
                        >
                          <span className={endDate ? "text-white" : "text-white/30"}>
                            {endDate ? format(endDate, "MMM d, yyyy") : "Pick a date"}
                          </span>
                          <CalendarIcon size={13} className="text-white/40" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="p-0 bg-[#111118] border-white/10 rounded-2xl">
                        <Calendar
                          mode="single"
                          selected={endDate}
                          onSelect={(d) => setValue("endDate", d)}
                          disabled={(d) => d < (startDate || new Date())}
                        />
                      </PopoverContent>
                    </Popover>
                    <ThemeInput
                      type="time"
                      className="font-mono text-sm"
                      {...register("endTime")}
                    />
                    {(errors.endDate || errors.endTime) && (
                      <p className="text-[11px] text-red-400 font-mono">
                        {errors.endDate?.message || errors.endTime?.message}
                      </p>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* Category */}
              <SectionCard icon={Tag} title="Category">
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={selectTriggerCls}>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent className={selectContentCls}>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id} className={selectItemCls}>
                            {cat.icon} {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.category && (
                  <p className="mt-1.5 text-[11px] text-red-400 font-mono">{errors.category.message}</p>
                )}
              </SectionCard>

              {/* Location */}
              <SectionCard icon={MapPin} title="Location">
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <Controller
                      control={control}
                      name="state"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={(v) => { field.onChange(v); setValue("city", ""); }}>
                          <SelectTrigger className={selectTriggerCls}>
                            <SelectValue placeholder="State" />
                          </SelectTrigger>
                          <SelectContent className={selectContentCls}>
                            {indianStates.map((s) => (
                              <SelectItem key={s.isoCode} value={s.name} className={selectItemCls}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <Controller
                      control={control}
                      name="city"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange} disabled={!selectedState}>
                          <SelectTrigger className={selectTriggerCls}>
                            <SelectValue placeholder={selectedState ? "City" : "State first"} />
                          </SelectTrigger>
                          <SelectContent className={selectContentCls}>
                            {cities.map((c) => (
                              <SelectItem key={c.name} value={c.name} className={selectItemCls}>{c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  {errors.city && (
                    <p className="text-[11px] text-red-400 font-mono">{errors.city.message}</p>
                  )}
                  <div className="h-px bg-white/[0.07]" />
                  <ThemeInput
                    type="url"
                    placeholder="Google Maps link (optional)"
                    {...register("venue")}
                  />
                  {errors.venue && (
                    <p className="text-[11px] text-red-400 font-mono">{errors.venue.message}</p>
                  )}
                  <ThemeInput
                    placeholder="Full address / venue name (optional)"
                    {...register("address")}
                  />
                </div>
              </SectionCard>

              {/* Description */}
              <SectionCard icon={AlignLeft} title="Description">
                <Textarea
                  {...register("description")}
                  rows={5}
                  placeholder="Tell people what makes this event unforgettable..."
                  className="
                    bg-white/5 border-white/10 text-white placeholder:text-white/25
                    resize-y focus-visible:ring-[rgba(var(--tc),0.3)]
                    focus-visible:border-[rgb(var(--tc))]
                    transition-all
                  "
                />
                {errors.description && (
                  <p className="mt-1.5 text-[11px] text-red-400 font-mono">{errors.description.message}</p>
                )}
              </SectionCard>

              {/* Tickets & Capacity */}
              <SectionCard icon={Ticket} title="Tickets & Capacity">
                <div className="space-y-3.5">
                  {/* Ticket type toggle */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { value: "free", label: "🎟 Free" },
                      { value: "paid", label: "💳 Paid" },
                    ].map(({ value, label }) => {
                      const active = ticketType === value;
                      return (
                        <label
                          key={value}
                          className={`
                            flex items-center justify-center gap-2 px-4 py-2.5
                            rounded-xl border cursor-pointer select-none
                            text-sm font-medium transition-all duration-150
                            ${active
                              ? "border-[rgb(var(--tc))] bg-[rgba(var(--tc),0.18)] text-white shadow-[0_0_0_1px_rgba(var(--tc),0.4)] font-semibold"
                              : "border-white/10 bg-white/[0.04] text-white/50 hover:bg-white/[0.07] hover:text-white hover:border-white/20"
                            }
                          `}
                        >
                          <input
                            type="radio"
                            value={value}
                            {...register("ticketType")}
                            className="sr-only"
                          />
                          {label}
                        </label>
                      );
                    })}
                  </div>

                  {ticketType === "paid" && (
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 font-mono text-sm pointer-events-none">
                        ₹
                      </span>
                      <ThemeInput
                        type="number"
                        placeholder="0.00"
                        className="pl-7 font-mono"
                        {...register("ticketPrice", { valueAsNumber: true })}
                      />
                    </div>
                  )}

                  <div className="h-px bg-white/[0.07]" />

                  <div className="space-y-1.5">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-white/30">
                      <Users size={10} /> Max Capacity
                    </p>
                    <ThemeInput
                      type="number"
                      placeholder="e.g. 100"
                      {...register("capacity", { valueAsNumber: true })}
                    />
                    {errors.capacity && (
                      <p className="text-[11px] text-red-400 font-mono">{errors.capacity.message}</p>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isLoading}
                className="
                  w-full h-14 rounded-2xl text-base font-bold tracking-wide
                  bg-[rgb(var(--tc))] hover:bg-[rgb(var(--tc))]/90
                  shadow-[0_4px_24px_rgba(var(--tc),0.45)]
                  hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(var(--tc),0.55)]
                  active:translate-y-0
                  transition-all duration-150
                  disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0
                "
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin mr-2" />
                    Creating your event...
                  </>
                ) : (
                  "Publish Event →"
                )}
              </Button>

            </div>
          </div>
        </form>
      </div>

      {showImagePicker && (
        <UnsplashImagePicker
          isOpen={showImagePicker}
          onClose={() => setShowImagePicker(false)}
          onSelect={(url) => {
            setValue("coverImage", url);
            setShowImagePicker(false);
          }}
        />
      )}
    </div>
  );
}