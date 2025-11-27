import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Wallet, LogOut, User, Menu, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { formatWalletAddress, formatCrypto } from "@/lib/authUtils";
import { useState } from "react";

interface HeaderProps {
  onToggleChat?: () => void;
  chatOpen?: boolean;
}

export function Header({ onToggleChat, chatOpen }: HeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Dashboard", active: location === "/" },
    { href: "/events", label: "Events", active: location === "/events" },
    { href: "/games", label: "Games", active: location === "/games" },
    { href: "/my-bets", label: "My Bets", active: location === "/my-bets" },
    { href: "/earn", label: "Earn Crypto", active: location === "/earn" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-primary/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4 lg:gap-8">
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <span className="font-display text-2xl font-bold tracking-wider text-primary neon-text">
              BET RIVALIS
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={link.active ? "secondary" : "ghost"}
                  className={`font-sans uppercase tracking-wide text-sm ${
                    link.active ? "text-primary neon-text-subtle" : "text-foreground/70"
                  }`}
                  data-testid={`link-nav-${link.label.toLowerCase().replace(" ", "-")}`}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 lg:gap-4">
          {isAuthenticated && (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-card border border-primary/30">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="font-mono text-sm text-primary" data-testid="text-balance">
                  {formatCrypto(user?.balance)} ETH
                </span>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleChat}
                className={`hidden lg:flex ${chatOpen ? "text-primary" : "text-foreground/70"}`}
                data-testid="button-toggle-chat"
              >
                <MessageCircle className="h-5 w-5" />
              </Button>
            </>
          )}

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full" data-testid="button-user-menu">
                  <Avatar className="h-9 w-9 border-2 border-primary/50">
                    <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || "User"} />
                    <AvatarFallback className="bg-primary/20 text-primary font-display">
                      {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-card border-primary/30" align="end" forceMount>
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium text-foreground" data-testid="text-username">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground" data-testid="text-email">
                    {user?.email}
                  </p>
                  {user?.walletAddress && (
                    <p className="text-xs text-primary font-mono" data-testid="text-wallet">
                      {formatWalletAddress(user.walletAddress)}
                    </p>
                  )}
                </div>
                <DropdownMenuSeparator className="bg-primary/20" />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer" data-testid="link-profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/wallet" className="cursor-pointer" data-testid="link-wallet">
                    <Wallet className="mr-2 h-4 w-4" />
                    <span>Wallet</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-primary/20" />
                <DropdownMenuItem asChild>
                  <a href="/api/logout" className="cursor-pointer text-destructive" data-testid="link-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <a href="/api/login">
              <Button className="neon-border-subtle" data-testid="button-login">
                <span className="font-display uppercase tracking-wide">Connect</span>
              </Button>
            </a>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-primary/30 bg-card p-4 animate-fade-in">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={link.active ? "secondary" : "ghost"}
                  className={`w-full justify-start font-sans uppercase tracking-wide ${
                    link.active ? "text-primary" : "text-foreground/70"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid={`link-mobile-${link.label.toLowerCase().replace(" ", "-")}`}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
            {isAuthenticated && (
              <div className="flex items-center gap-2 px-3 py-2 mt-2 rounded-md bg-background border border-primary/30">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="font-mono text-sm text-primary">
                  {formatCrypto(user?.balance)} ETH
                </span>
              </div>
            )}
          </div>
        </nav>
      )}

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
    </header>
  );
}
