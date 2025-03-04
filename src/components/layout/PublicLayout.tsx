import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const components = [
  {
    title: "Alert Dialog",
    href: "https://ui.shadcn.com/docs/components/alert-dialog",
    description:
      "A modal dialog that interrupts the user with important content and expects a response.",
  },
  {
    title: "Hover Card",
    href: "https://ui.shadcn.com/docs/components/hover-card",
    description:
      "For sighted users to preview information about a link without navigating to it.",
  },
  {
    title: "Progress",
    href: "https://ui.shadcn.com/docs/components/progress",
    description:
      "Displays the progress of a task changing from 0 to a given completion percentage.",
  },
  {
    title: "Scroll-area",
    href: "https://ui.shadcn.com/docs/components/scroll-area",
    description:
      "Visually or semantically separates content.",
  },
  {
    title: "Tabs",
    href: "https://ui.shadcn.com/docs/components/tabs",
    description:
      "A set of layered sections of content—known as tab panels—that are displayed one at a time.",
  },
  {
    title: "Tooltip",
    href: "https://ui.shadcn.com/docs/components/tooltip",
    description:
      "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.",
  },
];

interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout = ({ children }: PublicLayoutProps) => {
  const { session, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getProfile = async () => {
      if (!session?.user?.id) return;

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session?.user?.id)
          .single();

        if (error) {
          throw error;
        }

        setProfile(data);
      } catch (error: any) {
        console.error("Error fetching profile:", error);
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      }
    };

    getProfile();
  }, [session?.user?.id, toast]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-white border-b">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="font-bold text-xl">
            Podcast Platform
          </Link>

          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>
                  <NavLink
                    to="/"
                    className={({ isActive }) =>
                      isActive ? "text-blue-500" : "text-gray-600"
                    }
                  >
                    Home
                  </NavLink>
                </NavigationMenuTrigger>
              </NavigationMenuItem>

              {session ? (
                <NavigationMenuItem>
                  <NavigationMenuTrigger>
                    <NavLink
                      to="/dashboard"
                      className={({ isActive }) =>
                        isActive ? "text-blue-500" : "text-gray-600"
                      }
                    >
                      Dashboard
                    </NavLink>
                  </NavigationMenuTrigger>
                </NavigationMenuItem>
              ) : null}

              <NavigationMenuItem>
                <NavigationMenuTrigger>
                  <NavLink
                    to="/pricing"
                    className={({ isActive }) =>
                      isActive ? "text-blue-500" : "text-gray-600"
                    }
                  >
                    Pricing
                  </NavLink>
                </NavigationMenuTrigger>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger>
                  <NavLink
                    to="/blog"
                    className={({ isActive }) =>
                      isActive ? "text-blue-500" : "text-gray-600"
                    }
                  >
                    Blog
                  </NavLink>
                </NavigationMenuTrigger>
              </NavigationMenuItem>

              <a
                href="/rss-validator"
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                RSS Validator
              </a>

              <NavigationMenuItem>
                <NavigationMenuTrigger>More</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] md:grid-cols-2">
                    {components.map((component) => (
                      <NavigationMenuItem key={component.title}>
                        <NavigationMenuLink className="p-3">
                          <div className="text-sm font-medium leading-none">
                            {component.title}
                          </div>
                          <p className="line-clamp-2 text-sm leading-tight text-muted-foreground">
                            {component.description}
                          </p>
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    {profile ? (
                      <>
                        <AvatarImage src={profile?.avatar_url} alt={profile?.full_name} />
                        <AvatarFallback>{profile?.full_name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </>
                    ) : (
                      <>
                        <AvatarImage src={session?.user?.user_metadata?.avatar_url} alt={session?.user?.user_metadata?.full_name} />
                        <AvatarFallback>{session?.user?.user_metadata?.full_name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </>
                    )}
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem className="font-normal">
                  {profile?.full_name || session?.user?.user_metadata?.full_name || <Skeleton className="h-4 w-28"/>}
                  <div className="text-xs text-muted-foreground">
                    {session?.user?.email}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()}>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div>
              <Link to="/sign-in">
                <Button variant="outline" className="mr-2">
                  Sign In
                </Button>
              </Link>
              <Link to="/sign-up">
                <Button>Sign Up</Button>
              </Link>
            </div>
          )}

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full sm:w-64">
              <SheetHeader className="text-left">
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription>
                  Explore the platform and manage your account.
                </SheetDescription>
              </SheetHeader>
              <div className="mt-4">
                <Link to="/" className="block py-2 text-gray-600 hover:text-gray-900">
                  Home
                </Link>
                {session ? (
                  <Link to="/dashboard" className="block py-2 text-gray-600 hover:text-gray-900">
                    Dashboard
                  </Link>
                ) : null}
                <Link to="/pricing" className="block py-2 text-gray-600 hover:text-gray-900">
                  Pricing
                </Link>
                <Link to="/blog" className="block py-2 text-gray-600 hover:text-gray-900">
                  Blog
                </Link>
                <a
                  href="/rss-validator"
                  className="block py-2 text-gray-600 hover:text-gray-900"
                >
                  RSS Validator
                </a>
                {!session ? (
                  <>
                    <Link to="/sign-in" className="block py-2 text-gray-600 hover:text-gray-900">
                      Sign In
                    </Link>
                    <Link to="/sign-up" className="block py-2 text-gray-600 hover:text-gray-900">
                      Sign Up
                    </Link>
                  </>
                ) : null}
                {session ? (
                  <Button variant="outline" className="w-full mt-4" onClick={() => signOut()}>
                    Sign Out
                  </Button>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-gray-100 py-12 border-t">
        <div className="container text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} Podcast Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
