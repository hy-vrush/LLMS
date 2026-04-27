import { NextResponse } from 'next/server';
import { loadDefaultCourses } from '@/lib/course-loader';

export async function GET() {
  try {
    const courses = loadDefaultCourses();
    return NextResponse.json(courses);
  } catch (error) {
    console.error('API Error fetching courses:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}
