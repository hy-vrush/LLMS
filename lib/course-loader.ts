import fs from 'fs';
import path from 'path';

export function loadDefaultCourses() {
  const coursesDirectory = path.join(process.cwd(), 'lib/default-codes');
  
  function getJsonFiles(dir: string): string[] {
    let results: string[] = [];
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
      file = path.join(dir, file);
      const stat = fs.statSync(file);
      if (stat && stat.isDirectory()) {
        results = results.concat(getJsonFiles(file));
      } else if (file.endsWith('.json')) {
        results.push(file);
      }
    });
    return results;
  }

  try {
    if (!fs.existsSync(coursesDirectory)) {
      console.warn(`Directory ${coursesDirectory} does not exist.`);
      return [];
    }

    const filePaths = getJsonFiles(coursesDirectory);
    const courses = filePaths
      .map((filePath) => {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        try {
          return JSON.parse(fileContent);
        } catch (error) {
          console.error(`Error parsing JSON in ${filePath}:`, error);
          return null;
        }
      })
      .filter((course) => course !== null);

    return courses;
  } catch (error) {
    console.error('Error loading default courses:', error);
    return [];
  }
}
