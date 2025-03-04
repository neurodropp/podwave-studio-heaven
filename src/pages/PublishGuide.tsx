
import { ArrowLeft, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { LeftNavBar } from "@/components/layout/LeftNavBar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { InfoBox } from "@/components/metadata/InfoBox";

const PublishGuide = () => {
  const navigate = useNavigate();
  
  // Track which platforms are expanded
  const [expandedPlatforms, setExpandedPlatforms] = useState<Record<string, boolean>>({
    spotify: true,
    apple: false,
    youtube: false,
    amazon: false,
    deezer: false,
    stitcher: false,
    iheartradio: false,
    castbox: false,
    pocketcasts: false,
    overcast: false,
    tunein: false,
  });

  const togglePlatform = (platform: string) => {
    setExpandedPlatforms(prev => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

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

          <InfoBox
            variant="warning"
            title="Important: Before You Submit"
            description={
              "Make sure your podcast has at least one episode published. Most platforms will not accept a feed without episodes. Also verify your feed is valid with a tool like the Podbase Validator."
            }
          />

          <div className="space-y-4 mt-8">
            {/* Spotify */}
            <Collapsible
              open={expandedPlatforms.spotify}
              onOpenChange={() => togglePlatform('spotify')}
              className="border rounded-lg overflow-hidden"
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-blue-500 hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg" 
                    alt="Spotify" className="h-6 w-6" />
                  <h3 className="font-semibold">Spotify</h3>
                </div>
                {expandedPlatforms.spotify ? 
                  <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                }
              </CollapsibleTrigger>
              <CollapsibleContent className="bg-white p-4 pt-2">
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
              </CollapsibleContent>
            </Collapsible>

            {/* Apple Podcasts */}
            <Collapsible
              open={expandedPlatforms.apple}
              onOpenChange={() => togglePlatform('apple')}
              className="border rounded-lg overflow-hidden"
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-purple-500 hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Apple_Podcasts.svg/2000px-Apple_Podcasts.svg.png" 
                    alt="Apple Podcasts" className="h-6 w-6" />
                  <h3 className="font-semibold">Apple Podcasts</h3>
                </div>
                {expandedPlatforms.apple ? 
                  <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                }
              </CollapsibleTrigger>
              <CollapsibleContent className="bg-white p-4 pt-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Create an <a href="https://podcastsconnect.apple.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Apple Podcasts Connect</a> account (requires Apple ID).</li>
                  <li>Click the "+" button to add a new show.</li>
                  <li>Enter your RSS feed URL.</li>
                  <li>Verify ownership through email validation.</li>
                  <li>Review podcast details and submit for review.</li>
                  <li>Approval process typically takes 1-5 business days.</li>
                  <li>Once approved, your podcast will appear in Apple Podcasts directory.</li>
                </ol>
              </CollapsibleContent>
            </Collapsible>

            {/* YouTube / YouTube Music */}
            <Collapsible
              open={expandedPlatforms.youtube}
              onOpenChange={() => togglePlatform('youtube')}
              className="border rounded-lg overflow-hidden"
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-red-500 hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/800px-YouTube_full-color_icon_%282017%29.svg.png" 
                    alt="YouTube" className="h-6 w-6" />
                  <h3 className="font-semibold">YouTube / YouTube Music</h3>
                </div>
                {expandedPlatforms.youtube ? 
                  <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                }
              </CollapsibleTrigger>
              <CollapsibleContent className="bg-white p-4 pt-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Visit <a href="https://studio.youtube.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">YouTube Studio</a>.</li>
                  <li>Make sure your channel meets <a href="https://support.google.com/youtube/answer/9889112" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">podcast eligibility requirements</a>.</li>
                  <li>Go to "Create" → "Podcast" from the left menu.</li>
                  <li>Click "Add RSS feed" and enter your feed URL.</li>
                  <li>Verify ownership via email or through your website.</li>
                  <li>Review details and submit. Episodes will appear as videos on your channel.</li>
                  <li>Podcasts approved for YouTube will automatically be available on YouTube Music.</li>
                </ol>
              </CollapsibleContent>
            </Collapsible>

            {/* Amazon Music / Audible */}
            <Collapsible
              open={expandedPlatforms.amazon}
              onOpenChange={() => togglePlatform('amazon')}
              className="border rounded-lg overflow-hidden"
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-teal-500 hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <img src="https://m.media-amazon.com/images/G/01/dmusic/2018/acq/amazonMusic_logo_RGB_black._CB1564443954_.png" 
                    alt="Amazon Music" className="h-6" />
                  <h3 className="font-semibold">Amazon Music / Audible</h3>
                </div>
                {expandedPlatforms.amazon ? 
                  <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                }
              </CollapsibleTrigger>
              <CollapsibleContent className="bg-white p-4 pt-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Go to <a href="https://podcasters.amazon.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Amazon Music for Podcasters</a>.</li>
                  <li>Sign in with your Amazon account or create one.</li>
                  <li>Click "Add podcast" and enter your RSS feed URL.</li>
                  <li>Verify ownership through email or by adding a verification code to your RSS feed description.</li>
                  <li>Complete podcast details and category information.</li>
                  <li>Accept terms and submit for review.</li>
                  <li>Review typically takes 2-7 business days.</li>
                </ol>
              </CollapsibleContent>
            </Collapsible>

            {/* Deezer */}
            <Collapsible
              open={expandedPlatforms.deezer}
              onOpenChange={() => togglePlatform('deezer')}
              className="border rounded-lg overflow-hidden"
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-pink-500 hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Deezer_logo.svg/1024px-Deezer_logo.svg.png" 
                    alt="Deezer" className="h-5" />
                  <h3 className="font-semibold">Deezer</h3>
                </div>
                {expandedPlatforms.deezer ? 
                  <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                }
              </CollapsibleTrigger>
              <CollapsibleContent className="bg-white p-4 pt-2">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Visit <a href="https://podcasters.deezer.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Deezer for Podcasters</a>.</li>
                  <li>Create or sign in to a Deezer account.</li>
                  <li>Submit your RSS feed URL.</li>
                  <li>Verify ownership (typically via email).</li>
                  <li>Review your podcast details and submit.</li>
                  <li>Approval usually takes 1-3 business days.</li>
                </ol>
              </CollapsibleContent>
            </Collapsible>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Stitcher */}
              <Collapsible
                open={expandedPlatforms.stitcher}
                onOpenChange={() => togglePlatform('stitcher')}
                className="border rounded-lg overflow-hidden"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-orange-500 hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Stitcher_logo.svg/1200px-Stitcher_logo.svg.png" 
                      alt="Stitcher" className="h-5" />
                    <h3 className="font-semibold">Stitcher</h3>
                  </div>
                  {expandedPlatforms.stitcher ? 
                    <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </CollapsibleTrigger>
                <CollapsibleContent className="bg-white p-4 pt-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Create a <a href="https://partners.stitcher.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Stitcher Partner Portal</a> account.</li>
                    <li>Click "Add Show" and enter your RSS feed URL.</li>
                    <li>Complete required metadata and category information.</li>
                    <li>Submit for review (takes 1-5 business days).</li>
                  </ol>
                </CollapsibleContent>
              </Collapsible>

              {/* iHeartRadio */}
              <Collapsible
                open={expandedPlatforms.iheartradio}
                onOpenChange={() => togglePlatform('iheartradio')}
                className="border rounded-lg overflow-hidden"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-red-500 hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/IHeartRadio_logo.svg/1200px-IHeartRadio_logo.svg.png" 
                      alt="iHeartRadio" className="h-5" />
                    <h3 className="font-semibold">iHeartRadio</h3>
                  </div>
                  {expandedPlatforms.iheartradio ? 
                    <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </CollapsibleTrigger>
                <CollapsibleContent className="bg-white p-4 pt-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Submit your podcast through <a href="https://podcasters.iheart.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">iHeart Podcasters Portal</a>.</li>
                    <li>Create an account and enter your RSS feed URL.</li>
                    <li>Provide podcast details and verify ownership.</li>
                    <li>Review and approval typically takes 5-10 business days.</li>
                  </ol>
                </CollapsibleContent>
              </Collapsible>

              {/* Castbox */}
              <Collapsible
                open={expandedPlatforms.castbox}
                onOpenChange={() => togglePlatform('castbox')}
                className="border rounded-lg overflow-hidden"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-yellow-500 hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <img src="https://play-lh.googleusercontent.com/CbVf9TK_HVZvlBVejNRovXUIaHUyzALJtCdkWIyU2nMrjvhbGEj728WgqNXZBQ5AsJM" 
                      alt="Castbox" className="h-5 w-5" />
                    <h3 className="font-semibold">Castbox</h3>
                  </div>
                  {expandedPlatforms.castbox ? 
                    <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </CollapsibleTrigger>
                <CollapsibleContent className="bg-white p-4 pt-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Go to <a href="https://castbox.fm/creator/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Castbox for Creators</a>.</li>
                    <li>Sign up or log in, then click "Submit a Podcast".</li>
                    <li>Enter your RSS feed URL.</li>
                    <li>Verify ownership through email validation.</li>
                    <li>Approval takes approximately 1-3 business days.</li>
                  </ol>
                </CollapsibleContent>
              </Collapsible>

              {/* Pocket Casts */}
              <Collapsible
                open={expandedPlatforms.pocketcasts}
                onOpenChange={() => togglePlatform('pocketcasts')}
                className="border rounded-lg overflow-hidden"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-indigo-500 hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <img src="https://play-lh.googleusercontent.com/PysQFG2H3gSgD4L2OvQB7xpFfQ8svw-8ntGOpe3MQ1U9mvEz22ZVtZJSQJJxDUmWDzR8" 
                      alt="Pocket Casts" className="h-5 w-5" />
                    <h3 className="font-semibold">Pocket Casts</h3>
                  </div>
                  {expandedPlatforms.pocketcasts ? 
                    <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </CollapsibleTrigger>
                <CollapsibleContent className="bg-white p-4 pt-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Use <a href="https://pocketcasts.com/submit/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Pocket Casts submission form</a>.</li>
                    <li>Enter your RSS feed URL and contact email.</li>
                    <li>No account creation necessary.</li>
                    <li>Approval typically takes 1-3 business days.</li>
                  </ol>
                </CollapsibleContent>
              </Collapsible>

              {/* Overcast */}
              <Collapsible
                open={expandedPlatforms.overcast}
                onOpenChange={() => togglePlatform('overcast')}
                className="border rounded-lg overflow-hidden"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-blue-400 hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <img src="https://overcast.fm/img/logo.svg" 
                      alt="Overcast" className="h-5 w-5" />
                    <h3 className="font-semibold">Overcast</h3>
                  </div>
                  {expandedPlatforms.overcast ? 
                    <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </CollapsibleTrigger>
                <CollapsibleContent className="bg-white p-4 pt-2">
                  <p className="text-sm">Overcast doesn't have a separate submission process. If your podcast is in Apple Podcasts, it will automatically be available in Overcast within a day or two.</p>
                </CollapsibleContent>
              </Collapsible>

              {/* TuneIn */}
              <Collapsible
                open={expandedPlatforms.tunein}
                onOpenChange={() => togglePlatform('tunein')}
                className="border rounded-lg overflow-hidden"
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-4 bg-white border-l-4 border-l-green-500 hover:bg-gray-50">
                  <div className="flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/0/0f/TuneIn_Logo.svg" 
                      alt="TuneIn" className="h-5" />
                    <h3 className="font-semibold">TuneIn</h3>
                  </div>
                  {expandedPlatforms.tunein ? 
                    <ChevronUp className="h-5 w-5 text-gray-500" /> : 
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  }
                </CollapsibleTrigger>
                <CollapsibleContent className="bg-white p-4 pt-2">
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    <li>Submit your podcast through <a href="https://tunein.com/podcasters/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">TuneIn's podcast submission form</a>.</li>
                    <li>Provide RSS feed URL, contact info, and podcast details.</li>
                    <li>No account required for submission.</li>
                    <li>Review process can take 10-15 business days.</li>
                  </ol>
                </CollapsibleContent>
              </Collapsible>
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
