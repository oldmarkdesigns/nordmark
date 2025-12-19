import { X, User, Settings, LogOut, Moon, Bell, Shield, CreditCard, HelpCircle, FileText, BarChart3 } from 'lucide-react';
import { Sheet } from './ui/sheet';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { NEGATIVE_COLOR, cn } from '../lib/utils';

interface AccountSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AccountSheet({ open, onOpenChange }: AccountSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right">
      <div className="flex flex-col h-full">
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Settings</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {/* Account Section */}
            <div>
              <div className="flex items-center gap-3 mb-4 px-2">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold">John Doe</div>
                  <div className="text-sm text-muted-foreground">john.doe@example.com</div>
                </div>
                <Badge variant="secondary">Pro</Badge>
              </div>
              <Button variant="ghost" className="w-full justify-start gap-2">
                <User className="h-4 w-4" />
                <span>Edit Profile</span>
              </Button>
            </div>

            <Separator />

            {/* Trading & Preferences */}
            <div>
              <h3 className="text-sm font-semibold mb-2 px-2">Trading</h3>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Trading Preferences</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <CreditCard className="h-4 w-4" />
                  <span>Payment Methods</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Account Statements</span>
                </Button>
              </div>
            </div>

            <Separator />

            {/* Settings */}
            <div>
              <h3 className="text-sm font-semibold mb-2 px-2">Settings</h3>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <Settings className="h-4 w-4" />
                  <span>General Settings</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <Bell className="h-4 w-4" />
                  <span>Notifications</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <Moon className="h-4 w-4" />
                  <span>Theme</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <Shield className="h-4 w-4" />
                  <span>Security & Privacy</span>
                </Button>
              </div>
            </div>

            <Separator />

            {/* Support */}
            <div>
              <h3 className="text-sm font-semibold mb-2 px-2">Support</h3>
              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <HelpCircle className="h-4 w-4" />
                  <span>Help Center</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Documentation</span>
                </Button>
              </div>
            </div>

            <Separator />

            {/* Sign Out */}
            <Button variant="ghost" className={cn("w-full justify-start gap-2", NEGATIVE_COLOR, "hover:bg-rose-500/10")}>
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </Button>
          </div>
        </ScrollArea>
      </div>
    </Sheet>
  );
}

