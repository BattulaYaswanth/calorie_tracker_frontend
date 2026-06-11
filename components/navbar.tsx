"use client";

import * as React from "react";
import { Menu, Sparkles, LogOut, LogOutIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Link from "next/link";
import Cookies from 'js-cookie';
import { usePathname, useRouter } from "next/navigation";
import { useHomeStore } from "@/store/store";

// Navigation Links Data
const navItems = [
  { label: "Dashboard", href: "/home" },
  { label: "Analytics", href: "/home/analytics" },
  { label: "Diet Plan", href: "/home/dietplan" }
];

export default function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const {email,clearHomeData} = useHomeStore();
  const router = useRouter();
  const handleLogout = () => {
              Cookies.remove("accessToken")
              Cookies.remove("refreshToken")
              clearHomeData();
              router.push("/auth/signin")
           }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        
        {/* Logo Section */}
        <Link href="/" className="flex items-center space-x-2 font-bold text-xl tracking-tight text-primary">
          <Sparkles className="h-6 w-6 text-indigo-600" />
          <span>FitTrack</span>
        </Link>

        {/* Desktop Navigation */}
        <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
                {navItems.map((item) => (
                <NavigationMenuItem key={item.href}>
                    <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href={item.href}>
                        {item.label}
                    </Link>
                    </NavigationMenuLink>
                </NavigationMenuItem>
                ))}
            </NavigationMenuList>
        </NavigationMenu>

        {/* Right Side Action Buttons */}
        <div className="hidden md:flex items-center space-x-4">
          <div className="text-md text-gray-700">
              <span>{email}</span>
          </div>
          <Button className="bg-red-600 hover:bg-red-500 text-white"
           onClick={handleLogout}>
            <LogOutIcon className="mr-2 h-4 w-4" /> LogOut
          </Button>
        </div>

        {/* Mobile Navigation (Hamburger) */}
        <div className="flex md:hidden items-center space-x-2">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-75 sm:w-100">
              <SheetHeader className="text-left">
                <SheetTitle className="flex items-center space-x-2 font-bold text-xl">
                  <Sparkles className="h-6 w-6 text-indigo-600" />
                  <span>FitTrack</span>
                </SheetTitle>
              </SheetHeader>
              
              {/* Mobile Menu Links */}
              <nav className="flex flex-col space-y-4 mt-8">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium transition-colors hover:text-indigo-600 px-2 py-1 rounded-md hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                ))}
                <div>
                  <span>{email}</span>
                </div>
                <hr className="my-4 border-muted" />
                <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" /> Logout
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
}