"use client";

import React from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Coins,
  Compass,
  FileCheck2,
  FileEdit,
  FileSearch,
  FileText,
  Globe2,
  Heart,
  HeartHandshake,
  Inbox,
  Layers,
  MapPin,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Star,
  Target,
  ThumbsUp,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

export interface FilledIconProps {
  className?: string;
}

export function FilledHeartIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z" />
    </svg>
  );
}

export function FilledBriefcaseIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9 3a2 2 0 0 0-2 2v1H4a2 2 0 0 0-2 2v3.5h20V8a2 2 0 0 0-2-2h-3V5a2 2 0 0 0-2-2H9Zm0 3V5h6v1H9Zm-7 7v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5H2Z" />
    </svg>
  );
}

export function FilledBarChartIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="3" y="12" width="4.2" height="9" rx="1.4" />
      <rect x="9.9" y="7" width="4.2" height="14" rx="1.4" />
      <rect x="16.8" y="3" width="4.2" height="18" rx="1.4" />
    </svg>
  );
}

export function FilledTrendingUpIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M14.5 5a1 1 0 0 0 0 2h2.59l-4.59 4.59-3.3-3.3a1 1 0 0 0-1.4 0l-5.5 5.5a1 1 0 0 0 1.4 1.42l4.8-4.8 3.3 3.3a1 1 0 0 0 1.4 0l5.3-5.3V11a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1h-5.5Z" />
      <path opacity="0.45" d="M3 17.5 8.5 12l4 4 6.5-6.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5Z" />
    </svg>
  );
}

export function FilledCoinsIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <ellipse cx="12" cy="6.5" rx="7.5" ry="3" />
      <path d="M4.5 9.6v2.3c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V9.6c-1.66 1.24-4.46 1.9-7.5 1.9s-5.84-.66-7.5-1.9Z" />
      <path d="M4.5 14.5v2.3c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-2.3c-1.66 1.24-4.46 1.9-7.5 1.9s-5.84-.66-7.5-1.9Z" />
    </svg>
  );
}

export function FilledCheckCircleIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.707 8.293a1 1 0 0 0-1.414-1.414L10.75 13.42l-2.043-2.042a1 1 0 1 0-1.414 1.414l2.75 2.75a1 1 0 0 0 1.414 0l5.25-5.25Z"
      />
    </svg>
  );
}

export function FilledAlertCircleIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm0 5.5a1 1 0 0 1 1 1v4.75a1 1 0 1 1-2 0V8.5a1 1 0 0 1 1-1Zm0 10a1.15 1.15 0 1 1 0-2.3 1.15 1.15 0 0 1 0 2.3Z"
      />
    </svg>
  );
}

export function FilledAlertTriangleIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.29 3.86a2 2 0 0 1 3.42 0l8.02 13.75A2 2 0 0 1 20 20.6H4a2 2 0 0 1-1.73-2.99l8.02-13.75ZM12 8.75a1 1 0 0 1 1 1v3.75a1 1 0 1 1-2 0V9.75a1 1 0 0 1 1-1Zm0 8.5a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"
      />
    </svg>
  );
}

export function FilledClockIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm1 5a1 1 0 1 0-2 0v5a1 1 0 0 0 .445.832l3.25 2.167a1 1 0 1 0 1.11-1.664L13 11.465V7Z"
      />
    </svg>
  );
}

export function FilledStarIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.46l-5.87 3.08 1.12-6.53L2.51 9.39l6.56-.95L12 2.5Z" />
    </svg>
  );
}

export function FilledAwardIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <circle cx="12" cy="9" r="6" />
      <path d="M8.5 14.8 7 22l5-2.6L17 22l-1.5-7.2a7.5 7.5 0 0 1-7 0Z" />
    </svg>
  );
}

export function FilledUsersIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <circle cx="9.2" cy="7.8" r="3.4" />
      <path d="M2.5 19.2c0-3.1 3-5.2 6.7-5.2s6.7 2.1 6.7 5.2v.8H2.5v-.8Z" />
      <circle cx="16.8" cy="8.8" r="2.6" />
      <path d="M16.9 14.3c2.6.2 4.6 1.8 4.6 4.4v1.3h-4.3v-.9c0-1.7-.7-3.3-1.9-4.5.5-.2 1.1-.3 1.6-.3Z" />
    </svg>
  );
}

export function FilledWalletIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 5a2 2 0 0 0-2 2v10a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-7a2 2 0 0 0-2-2h-1V6a2 2 0 0 0-2-2H4Zm1 2h12v1H5a1 1 0 0 1 0-2Zm11 5.5a1.5 1.5 0 1 0 0 3h3a1.5 1.5 0 0 0 0-3h-3Z"
      />
    </svg>
  );
}

export function FilledShieldCheckIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.2 4.4 5.4A1.5 1.5 0 0 0 3.5 6.8v4.9c0 5.1 3.5 9.6 8.5 10.9 5-1.3 8.5-5.8 8.5-10.9V6.8a1.5 1.5 0 0 0-.9-1.4L12 2.2Zm3.95 7.55a.9.9 0 0 0-1.27-1.27L11 12.15l-1.68-1.68a.9.9 0 0 0-1.27 1.27l2.32 2.32a.9.9 0 0 0 1.27 0l4.31-4.31Z"
      />
    </svg>
  );
}

export function FilledShieldIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.2 4.4 5.4A1.5 1.5 0 0 0 3.5 6.8v4.9c0 5.1 3.5 9.6 8.5 10.9 5-1.3 8.5-5.8 8.5-10.9V6.8a1.5 1.5 0 0 0-.9-1.4L12 2.2Z" />
    </svg>
  );
}

export function FilledShieldAlertIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.2 4.4 5.4A1.5 1.5 0 0 0 3.5 6.8v4.9c0 5.1 3.5 9.6 8.5 10.9 5-1.3 8.5-5.8 8.5-10.9V6.8a1.5 1.5 0 0 0-.9-1.4L12 2.2Zm0 5.3a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0v-4a1 1 0 0 1 1-1Zm0 8.8a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"
      />
    </svg>
  );
}

export function FilledBuildingIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3a2 2 0 0 0-2 2v16h18V9a2 2 0 0 0-2-2h-4V5a2 2 0 0 0-2-2H5Zm2 4h2v2H7V7Zm4 0h2v2h-2V7Zm-4 4h2v2H7v-2Zm4 0h2v2h-2v-2Zm4 0h2v2h-2v-2Zm-8 4h2v2H7v-2Zm4 0h2v2h-2v-2Zm4 0h2v2h-2v-2Z"
      />
    </svg>
  );
}

export function FilledLayersIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.8 2.8 7.6 12 12.4l9.2-4.8L12 2.8Z" />
      <path d="m2.8 12 9.2 4.8 9.2-4.8-1.9-1-7.3 3.8-7.3-3.8-1.9 1Z" />
      <path d="m2.8 16.4 9.2 4.8 9.2-4.8-1.9-1-7.3 3.8-7.3-3.8-1.9 1Z" />
    </svg>
  );
}

export function FilledFileTextIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.4a2 2 0 0 0-.586-1.414l-4.4-4.4A2 2 0 0 0 13.6 2H6Zm7.5 1.8V7.5h3.7l-3.7-3.7ZM8 11.5a.9.9 0 0 1 .9-.9h6.2a.9.9 0 1 1 0 1.8H8.9a.9.9 0 0 1-.9-.9Zm0 3.75a.9.9 0 0 1 .9-.9h6.2a.9.9 0 1 1 0 1.8H8.9a.9.9 0 0 1-.9-.9Z"
      />
    </svg>
  );
}

export function FilledFileSearchIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.4a2 2 0 0 0-.586-1.414l-4.4-4.4A2 2 0 0 0 13.6 2H6Zm7.5 1.8V7.5h3.7l-3.7-3.7Zm-2.25 7.45a3.25 3.25 0 1 0 1.66 6.05l1.64 1.64a.9.9 0 1 0 1.27-1.27l-1.64-1.64a3.25 3.25 0 0 0-2.93-4.78Zm0 1.7a1.55 1.55 0 1 1 0 3.1 1.55 1.55 0 0 1 0-3.1Z"
      />
    </svg>
  );
}

export function FilledClipboardListIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.5 2a1.5 1.5 0 0 0-1.5 1.5V4a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-.5A1.5 1.5 0 0 0 14.5 2h-5Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 4.5a2 2 0 0 0-2 2V20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-1.2v.6a1.9 1.9 0 0 1-1.9 1.9H9.1a1.9 1.9 0 0 1-1.9-1.9v-.6H6Zm2.5 6.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.2.1a.9.9 0 1 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Zm-3.2 4.1a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.2.1a.9.9 0 1 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z"
      />
    </svg>
  );
}

export function FilledFileEditIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8.6l-.4-2.8a1.5 1.5 0 0 1 .42-1.27l4.38-4.38V8.4a2 2 0 0 0-.586-1.414l-4.4-4.4A2 2 0 0 0 12.6 2H6Zm7.5 1.8V7.5h3.7l-3.7-3.7Z" />
      <path d="m20.85 13.85-4.7 4.7-.5 2.45 2.45-.5 4.7-4.7a1.38 1.38 0 0 0 0-1.95l-.01-.01a1.38 1.38 0 0 0-1.94.01Z" />
    </svg>
  );
}

export function FilledFileCheckIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.4a2 2 0 0 0-.586-1.414l-4.4-4.4A2 2 0 0 0 13.6 2H6Zm7.5 1.8V7.5h3.7l-3.7-3.7Zm2.2 8.9a.9.9 0 0 0-1.27-1.27l-3.3 3.3-1.45-1.45a.9.9 0 1 0-1.27 1.27l2.09 2.09a.9.9 0 0 0 1.27 0l3.93-3.94Z"
      />
    </svg>
  );
}

export function FilledActivityIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5Zm4.25 4.2a1 1 0 0 1 .94.67l1.95 5.45 1.67-3.65a1 1 0 0 1 1.78-.07l1.36 2.4H18a1 1 0 1 1 0 2h-1.64a1 1 0 0 1-.87-.5l-.73-1.3-1.78 3.9a1 1 0 0 1-1.85-.07l-1.95-5.43-.96 2.55a1 1 0 0 1-.94.65H6a1 1 0 1 1 0-2h1.6l1.31-3.48a1 1 0 0 1 .94-.67Z"
      />
    </svg>
  );
}

export function FilledTargetIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm0 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z"
      />
    </svg>
  );
}

export function FilledGlobeIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm6.93 6h-3.17a14.4 14.4 0 0 0-1.45-3.66A8.03 8.03 0 0 1 18.93 8ZM12 4.08c.88 1.15 1.58 2.48 1.98 3.92h-3.96c.4-1.44 1.1-2.77 1.98-3.92ZM9.69 4.34A14.4 14.4 0 0 0 8.24 8H5.07a8.03 8.03 0 0 1 4.62-3.66ZM4.26 10h3.62c-.1.65-.15 1.32-.15 2s.05 1.35.15 2H4.26A7.96 7.96 0 0 1 4 12c0-.68.09-1.35.26-2Zm.81 6h3.17c.35 1.34.84 2.57 1.45 3.66A8.03 8.03 0 0 1 5.07 16Zm4.95 0h3.96c-.4 1.44-1.1 2.77-1.98 3.92-.88-1.15-1.58-2.48-1.98-3.92Zm4.29 3.66c.61-1.09 1.1-2.32 1.45-3.66h3.17a8.03 8.03 0 0 1-4.62 3.66ZM19.74 14h-3.62c.1-.65.15-1.32.15-2s-.05-1.35-.15-2h3.62c.17.65.26 1.32.26 2s-.09 1.35-.26 2Z"
      />
    </svg>
  );
}

export function FilledMapPinIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.05 6.3 11.4 6.57 11.67a1.3 1.3 0 0 0 1.86 0C13.2 20.9 19.5 14.55 19.5 9.5A7.5 7.5 0 0 0 12 2Zm0 10.25a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z"
      />
    </svg>
  );
}

export function FilledThumbsUpIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M2 10.5A1.5 1.5 0 0 1 3.5 9H6v12H3.5A1.5 1.5 0 0 1 2 19.5v-9ZM8 9.2l3.8-6a1.4 1.4 0 0 1 2.55.9L13.7 8h5.65a2.2 2.2 0 0 1 2.15 2.66l-1.5 7.2A2.5 2.5 0 0 1 17.55 20H8V9.2Z" />
    </svg>
  );
}

export function FilledInboxIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5.2 4A2.2 2.2 0 0 0 3 6.2V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.2A2.2 2.2 0 0 0 18.8 4H5.2ZM5 13V6.2c0-.11.09-.2.2-.2h13.6c.11 0 .2.09.2.2V13h-3.8a1 1 0 0 0-.9.55l-.55 1.1a1.5 1.5 0 0 1-1.35.85h-.8a1.5 1.5 0 0 1-1.35-.85l-.55-1.1A1 1 0 0 0 8.8 13H5Z" />
    </svg>
  );
}

export function FilledCompassIcon({ className = "w-4 h-4" }: FilledIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm4.45 5.55-2.1 5.65a1.5 1.5 0 0 1-.88.88l-5.65 2.1 2.1-5.65a1.5 1.5 0 0 1 .88-.88l5.65-2.1Z"
      />
    </svg>
  );
}

const LUCIDE_TO_FILLED_MAP = new Map<React.ElementType, React.FC<FilledIconProps>>([
  [Heart, FilledHeartIcon],
  [HeartHandshake, FilledHeartIcon],
  [Briefcase, FilledBriefcaseIcon],
  [TrendingUp, FilledTrendingUpIcon],
  [BarChart3, FilledBarChartIcon],
  [Coins, FilledCoinsIcon],
  [CheckCircle2, FilledCheckCircleIcon],
  [AlertCircle, FilledAlertCircleIcon],
  [AlertTriangle, FilledAlertTriangleIcon],
  [Clock, FilledClockIcon],
  [Star, FilledStarIcon],
  [Award, FilledAwardIcon],
  [Users, FilledUsersIcon],
  [Wallet, FilledWalletIcon],
  [ShieldCheck, FilledShieldCheckIcon],
  [Shield, FilledShieldIcon],
  [ShieldAlert, FilledShieldAlertIcon],
  [Building2, FilledBuildingIcon],
  [Layers, FilledLayersIcon],
  [FileText, FilledFileTextIcon],
  [FileEdit, FilledFileEditIcon],
  [FileSearch, FilledFileSearchIcon],
  [ClipboardList, FilledClipboardListIcon],
  [FileCheck2, FilledFileCheckIcon],
  [Activity, FilledActivityIcon],
  [Target, FilledTargetIcon],
  [Globe2, FilledGlobeIcon],
  [MapPin, FilledMapPinIcon],
  [ThumbsUp, FilledThumbsUpIcon],
  [Inbox, FilledInboxIcon],
  [Compass, FilledCompassIcon],
]);

export function FilledKpiIcon({
  icon: IconComponent,
  className = "w-4 h-4",
}: {
  icon: React.ElementType;
  className?: string;
}) {
  const MappedIcon = LUCIDE_TO_FILLED_MAP.get(IconComponent);
  if (MappedIcon) {
    return <MappedIcon className={className} />;
  }
  return <IconComponent className={className} aria-hidden="true" />;
}
