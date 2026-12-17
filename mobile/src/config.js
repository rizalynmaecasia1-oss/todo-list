// Base URL of the Laravel API (set EXPO_PUBLIC_API_URL in mobile/.env).
const fallback = 'http://10.22.4.9:8000/api';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || fallback).replace(/\/+$/, '');

export const CATEGORIES = ['School', 'Daily', 'Work', 'Personal'];
export const PRIORITIES = ['low', 'medium', 'high'];
