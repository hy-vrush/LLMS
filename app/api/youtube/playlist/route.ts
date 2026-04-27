import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const playlistId = searchParams.get('playlistId');

  if (!playlistId) {
    return NextResponse.json({ error: 'Playlist ID is required' }, { status: 400 });
  }

  try {
    const url = `https://www.youtube.com/playlist?list=${playlistId}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch playlist page');
    }

    const html = await response.text();
    console.log(`Fetched HTML length: ${html.length}`);
    
    // Extract ytInitialData - more robust regex (using [\s\S] instead of /s flag for compatibility)
    const regex = /ytInitialData\s*=\s*({[\s\S]+?});/;
    const match = html.match(regex);
    
    if (!match) {
      console.log('Regex 1 failed, trying Regex 2');
      const altRegex = /var ytInitialData = ({.*?});/;
      const altMatch = html.match(altRegex);
      if (!altMatch) {
        console.log('Regex 2 failed, trying Regex 3');
        const thirdRegex = /window\["ytInitialData"\]\s*=\s*({[\s\S]+?});/;
        const thirdMatch = html.match(thirdRegex);
        if (!thirdMatch) {
          throw new Error('Could not find playlist data in page');
        }
        return processData(JSON.parse(thirdMatch[1]));
      }
      return processData(JSON.parse(altMatch[1]));
    }

    return processData(JSON.parse(match[1]));

  } catch (error) {
    console.error('YouTube Playlist Import Error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to import playlist' }, { status: 500 });
  }
}

function processData(data: any) {
  // Navigate through the complex YouTube JSON structure
  // Path 1: Desktop Standard
  let videos = data.contents?.twoColumnBrowseResultsRenderer?.tabs?.find((t: any) => t.tabRenderer?.content)?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents;

  if (!videos) {
    console.log('Path 1 failed, trying Path 2');
    // Path 2: Alternative Desktop
    videos = data.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents;
  }

  if (!videos) {
    console.log('Path 2 failed, trying Path 3');
    // Path 3: Mobile or Single Column
    videos = data.contents?.singleColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents;
  }

  if (!videos) {
    console.log('Path 3 failed, trying Path 4 (Micro-format)');
    // Path 4: Micro-format / Sidebar
    videos = data.contents?.twoColumnWatchNextResults?.playlist?.playlist?.contents;
  }

  if (!videos) {
    console.log('All paths failed. Data structure:', JSON.stringify(data).substring(0, 500));
    throw new Error('Could not parse playlist videos from YouTube data structure');
  }

  const parsedVideos = parseVideos(videos);
  console.log(`Successfully parsed ${parsedVideos.length} videos`);

  return NextResponse.json({ 
    title: data.metadata?.playlistMetadataRenderer?.title || data.header?.playlistHeaderRenderer?.title?.simpleText || 'Imported Playlist',
    videos: parsedVideos 
  });
}

function parseVideos(contents: any[]) {
  return contents
    .filter((item: any) => item.playlistVideoRenderer)
    .map((item: any) => {
      const video = item.playlistVideoRenderer;
      return {
        id: video.videoId,
        title: video.title?.runs?.[0]?.text || video.title?.simpleText || 'Untitled Video',
        duration: video.lengthText?.simpleText || '0:00',
        thumbnail: video.thumbnail?.thumbnails?.[0]?.url || '',
      };
    });
}
