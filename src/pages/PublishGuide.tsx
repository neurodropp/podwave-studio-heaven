
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { LeftNavBar } from "@/components/layout/LeftNavBar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const PublishGuide = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <LeftNavBar />
      <div className="flex-1 ml-16 p-8">
        <div className="mx-auto max-w-4xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Publish Your Podcast</h1>
            <p className="mt-1 text-sm text-gray-500">
              Follow these steps to distribute your podcast on major platforms
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-amber-800">Important: Before You Submit</h3>
              <p className="text-sm text-amber-700">
                Make sure your podcast has at least one episode published. Most platforms will not accept 
                a feed without episodes. Also verify your feed is valid with a tool like the <a 
                href="https://podba.se/validate/" className="text-blue-600 hover:underline" 
                target="_blank" rel="noopener noreferrer">Podbase Validator</a>.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg" 
                  alt="Spotify" className="h-6 w-6" />
                  Spotify
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Visit <a href="https://podcasters.spotify.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Spotify for Podcasters</a>.</li>
                  <li>Create or sign in to your account.</li>
                  <li>Click "Add a podcast" button.</li>
                  <li>Select "Import or migrate a podcast".</li>
                  <li>Enter your podcast RSS feed URL (e.g., <code className="bg-gray-100 p-1 rounded">https://yourdomain.com/publisher-slug/podcast-slug/feed.xml</code>).</li>
                  <li>Verify ownership through the provided methods (usually via email).</li>
                  <li>Review your podcast information and submit.</li>
                  <li>Approval usually takes 2-5 business days.</li>
                </ol>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Apple_Podcasts.svg/2000px-Apple_Podcasts.svg.png" 
                  alt="Apple Podcasts" className="h-6 w-6" />
                  Apple Podcasts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Create an <a href="https://podcastsconnect.apple.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Apple Podcasts Connect</a> account (requires Apple ID).</li>
                  <li>Click the "+" button to add a new show.</li>
                  <li>Enter your RSS feed URL.</li>
                  <li>Verify ownership through email validation.</li>
                  <li>Review podcast details and submit for review.</li>
                  <li>Approval process typically takes 1-5 business days.</li>
                  <li>Once approved, your podcast will appear in Apple Podcasts directory.</li>
                </ol>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/800px-YouTube_full-color_icon_%282017%29.svg.png" 
                  alt="YouTube" className="h-6 w-6" />
                  YouTube / YouTube Music
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Visit <a href="https://studio.youtube.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">YouTube Studio</a>.</li>
                  <li>Make sure your channel meets <a href="https://support.google.com/youtube/answer/9889112" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">podcast eligibility requirements</a>.</li>
                  <li>Go to "Create" → "Podcast" from the left menu.</li>
                  <li>Click "Add RSS feed" and enter your feed URL.</li>
                  <li>Verify ownership via email or through your website.</li>
                  <li>Review details and submit. Episodes will appear as videos on your channel.</li>
                  <li>Podcasts approved for YouTube will automatically be available on YouTube Music.</li>
                </ol>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-teal-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src="https://m.media-amazon.com/images/G/01/dmusic/2018/acq/amazonMusic_logo_RGB_black._CB1564443954_.png" 
                  alt="Amazon Music" className="h-6" />
                  Amazon Music / Audible
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Go to <a href="https://podcasters.amazon.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Amazon Music for Podcasters</a>.</li>
                  <li>Sign in with your Amazon account or create one.</li>
                  <li>Click "Add podcast" and enter your RSS feed URL.</li>
                  <li>Verify ownership through email or by adding a verification code to your RSS feed description.</li>
                  <li>Complete podcast details and category information.</li>
                  <li>Accept terms and submit for review.</li>
                  <li>Review typically takes 2-7 business days.</li>
                </ol>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-pink-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Deezer_logo.svg/1024px-Deezer_logo.svg.png" 
                  alt="Deezer" className="h-5" />
                  Deezer
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Visit <a href="https://podcasters.deezer.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Deezer for Podcasters</a>.</li>
                  <li>Create or sign in to a Deezer account.</li>
                  <li>Submit your RSS feed URL.</li>
                  <li>Verify ownership (typically via email).</li>
                  <li>Review your podcast details and submit.</li>
                  <li>Approval usually takes 1-3 business days.</li>
                </ol>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-l-4 border-l-orange-500">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Stitcher_logo.svg/1200px-Stitcher_logo.svg.png" 
                    alt="Stitcher" className="h-5" />
                    Stitcher
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Create a <a href="https://partners.stitcher.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Stitcher Partner Portal</a> account.</li>
                    <li>Click "Add Show" and enter your RSS feed URL.</li>
                    <li>Complete required metadata and category information.</li>
                    <li>Submit for review (takes 1-5 business days).</li>
                  </ol>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-red-500">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/IHeartRadio_logo.svg/1200px-IHeartRadio_logo.svg.png" 
                    alt="iHeartRadio" className="h-5" />
                    iHeartRadio
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Submit your podcast through <a href="https://podcasters.iheart.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">iHeart Podcasters Portal</a>.</li>
                    <li>Create an account and enter your RSS feed URL.</li>
                    <li>Provide podcast details and verify ownership.</li>
                    <li>Review and approval typically takes 5-10 business days.</li>
                  </ol>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-yellow-500">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <img src="https://play-lh.googleusercontent.com/CbVf9TK_HVZvlBVejNRovXUIaHUyzALJtCdkWIyU2nMrjvhbGEj728WgqNXZBQ5AsJM" 
                    alt="Castbox" className="h-5 w-5" />
                    Castbox
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Go to <a href="https://castbox.fm/creator/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Castbox for Creators</a>.</li>
                    <li>Sign up or log in, then click "Submit a Podcast".</li>
                    <li>Enter your RSS feed URL.</li>
                    <li>Verify ownership through email validation.</li>
                    <li>Approval takes approximately 1-3 business days.</li>
                  </ol>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-indigo-500">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <img src="https://play-lh.googleusercontent.com/PysQFG2H3gSgD4L2OvQB7xpFfQ8svw-8ntGOpe3MQ1U9mvEz22ZVtZJSQJJxDUmWDzR8" 
                    alt="Pocket Casts" className="h-5 w-5" />
                    Pocket Casts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Use <a href="https://pocketcasts.com/submit/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Pocket Casts submission form</a>.</li>
                    <li>Enter your RSS feed URL and contact email.</li>
                    <li>No account creation necessary.</li>
                    <li>Approval typically takes 1-3 business days.</li>
                  </ol>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-blue-400">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <img src="https://overcast.fm/img/logo.svg" 
                    alt="Overcast" className="h-5 w-5" />
                    Overcast
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm">Overcast doesn't have a separate submission process. If your podcast is in Apple Podcasts, it will automatically be available in Overcast within a day or two.</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-green-500">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/0/0f/TuneIn_Logo.svg" 
                    alt="TuneIn" className="h-5" />
                    TuneIn
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Submit your podcast through <a href="https://tunein.com/podcasters/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">TuneIn's podcast submission form</a>.</li>
                    <li>Provide RSS feed URL, contact info, and podcast details.</li>
                    <li>No account required for submission.</li>
                    <li>Review process can take 10-15 business days.</li>
                  </ol>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="mt-10 bg-gray-100 p-6 rounded-lg">
            <h3 className="text-lg font-medium mb-2">Tracking Your Podcast's Performance</h3>
            <p className="text-gray-600 mb-3">
              Most platforms provide analytics dashboards to track your podcast's performance. Make sure to check these regularly 
              to understand your audience and optimize your content.
            </p>
            <Button onClick={() => navigate("/dashboard")} className="bg-black hover:bg-gray-800 text-white">
              View Your Analytics
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PublishGuide;
