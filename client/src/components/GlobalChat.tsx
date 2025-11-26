import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, X, Users, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userImage?: string;
  message: string;
  createdAt: string;
}

interface GlobalChatProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  onlineCount: number;
}

export function GlobalChat({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  onlineCount,
}: GlobalChatProps) {
  const { user, isAuthenticated } = useAuth();
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && isAuthenticated) {
      onSendMessage(newMessage.trim());
      setNewMessage("");
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (!isOpen) return null;

  return (
    <Card 
      className="fixed right-4 top-20 w-80 h-[calc(100vh-6rem)] retro-card flex flex-col z-40 animate-slide-in-right"
      data-testid="card-global-chat"
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 border-b border-primary/20">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-primary" />
          <CardTitle className="font-display text-sm uppercase tracking-wider text-primary">
            Global Chat
          </CardTitle>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="font-mono text-xs">
            <Users className="mr-1 h-3 w-3" />
            {onlineCount}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={onClose}
            data-testid="button-close-chat"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 overflow-hidden">
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <MessageCircle className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No messages yet</p>
                <p className="text-xs text-muted-foreground">Be the first to chat!</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isOwnMessage = msg.userId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2 ${isOwnMessage ? "flex-row-reverse" : ""}`}
                    data-testid={`chat-message-${msg.id}`}
                  >
                    <Avatar className="h-8 w-8 shrink-0 border border-primary/30">
                      <AvatarImage src={msg.userImage} alt={msg.userName} />
                      <AvatarFallback className="bg-primary/20 text-primary text-xs font-display">
                        {msg.userName[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`flex-1 ${isOwnMessage ? "text-right" : ""}`}>
                      <div className={`flex items-center gap-2 ${isOwnMessage ? "justify-end" : ""}`}>
                        <span className="text-xs font-medium text-primary" data-testid={`chat-username-${msg.id}`}>
                          {msg.userName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                      <div
                        className={`mt-1 inline-block rounded-lg px-3 py-2 text-sm ${
                          isOwnMessage
                            ? "bg-primary/20 text-foreground"
                            : "bg-card border border-primary/20 text-foreground"
                        }`}
                      >
                        {msg.message}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="border-t border-primary/20 p-3">
        {isAuthenticated ? (
          <form onSubmit={handleSubmit} className="flex w-full gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="retro-input text-sm"
              maxLength={500}
              data-testid="input-chat-message"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newMessage.trim()}
              className="shrink-0"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        ) : (
          <a href="/api/login" className="w-full">
            <Button variant="outline" className="w-full border-primary/30" data-testid="button-login-to-chat">
              Login to Chat
            </Button>
          </a>
        )}
      </CardFooter>
    </Card>
  );
}
