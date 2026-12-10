'use client';

import DashboardAuthState from '@/components/DashboardAuthState';
import MessageCard from '@/components/MessageCard';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Message } from '@/model/User';
import { acceptMessageSchema } from '@/schemas/acceptMessageSchema';
import { ApiResponse } from '@/types/ApiResponse';
import { zodResolver } from '@hookform/resolvers/zod';
import axios, { AxiosError } from 'axios';
import { ArrowUpRight, Copy, Inbox, Loader2, RefreshCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { User } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

export default function DashboardPage() {
  const { data: session, status } = useSession();

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);

  const handleDeleteMessage = async (messageId: string) => {
    setMessages(
      messages.filter((message) => message._id.toString() !== messageId)
    );
  };

  // zod implementation
  const form = useForm<z.infer<typeof acceptMessageSchema>>({
    resolver: zodResolver(acceptMessageSchema),
    defaultValues: {
      acceptMessages: false,
    },
  });

  const { watch, register, setValue } = form;

  const acceptMessages = watch('acceptMessages');

  const fetchAcceptMessage = useCallback(async () => {
    setIsSwitchLoading(true);

    try {
      const response = await axios.get('/api/accept-messages');
      setValue('acceptMessages', response.data.isAcceptingMessages!);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      let errorMessage = axiosError.response?.data.message;
      toast.error(errorMessage);
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  const fetchMessages = useCallback(
    async (refresh: boolean = false) => {
      setIsLoading(true);
      setIsSwitchLoading(false);

      try {
        const response = await axios.get('/api/get-messages');
        setMessages(response.data.messages || []);

        if (refresh) {
          toast.info('Showing Latest Messages');
        }
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>;
        let errorMessage = axiosError.response?.data.message;
        if (errorMessage === 'No Message Found') {
          toast.info(errorMessage);
        } else {
          toast.error(errorMessage);
        }
      } finally {
        setIsLoading(false);
        setIsSwitchLoading(false);
      }
    },
    [setMessages, setIsLoading]
  );

  useEffect(() => {
    if (!session || !session.user) return;

    fetchMessages();
    fetchAcceptMessage();
  }, [session, setValue, fetchAcceptMessage, fetchMessages]);

  // handle switch change
  const handleSwitchChange = async () => {
    try {
      const response = await axios.post('/api/accept-messages', {
        acceptMessages: !acceptMessages,
      });

      setValue('acceptMessages', !acceptMessages);
      toast.success(response.data.message);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      let errorMessage = axiosError.response?.data.message;
      toast.error(errorMessage);
    }
  };

  if (status === 'loading') {
    return <DashboardAuthState status="loading" />;
  }

  if (!session || !session.user) {
    return <DashboardAuthState status="unauthenticated" />;
  }

  const { username } = session?.user as User;
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.host}`
      : '';
  const profileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    toast.success('Profile URL has been copied to clipboard.');
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 md:px-8 md:py-14">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Your private corner
          </p>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Your message board</h1>
          <p className="mt-3 text-muted-foreground">A little space for the honest things people want to tell you.</p>
        </div>
        <Button variant="outline" className="w-full rounded-full bg-card md:w-auto" onClick={() => fetchMessages(true)} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
          Refresh inbox
        </Button>
      </div>

      <section className="mb-8 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-3xl bg-gradient-to-br from-[#25154d] via-[#392278] to-primary p-6 text-white shadow-xl shadow-primary/15 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-white/70"><ShieldCheck className="h-4 w-4" /> Your anonymous link</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight">Let them say it out loud.</h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-white/70">Share your personal link and get honest notes from the people around you.</p>
            </div>
            <span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-white/10 sm:flex"><ArrowUpRight className="h-6 w-6" /></span>
          </div>
          <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 sm:flex-row">
            <input
              aria-label="Your public message link"
              type="text"
              value={profileUrl}
              readOnly
              className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-xs text-white outline-none placeholder:text-white/50 sm:text-sm"
            />
            <Button onClick={copyToClipboard} className="rounded-xl bg-white font-semibold text-[#241443] hover:bg-white/90">
              <Copy className="mr-2 h-4 w-4" /> Copy link
            </Button>
          </div>
          <a href={profileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-white/75 hover:text-white">
            Preview your page <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-7">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">Inbox status</p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xl font-bold">{acceptMessages ? 'Open for messages' : 'Taking a break'}</p>
                <p className="mt-1 text-sm text-muted-foreground">{acceptMessages ? 'Anyone with your link can write to you.' : 'Your link is paused for now.'}</p>
              </div>
              <Switch
                {...register('acceptMessages')}
                checked={acceptMessages}
                onCheckedChange={handleSwitchChange}
                disabled={isSwitchLoading}
              />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <span className={`h-2 w-2 rounded-full ${acceptMessages ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
            {isSwitchLoading ? 'Updating your status…' : acceptMessages ? 'Messages are enabled' : 'Messages are paused'}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight"><Inbox className="h-5 w-5 text-primary" /> Your inbox</h2>
            <p className="mt-1 text-sm text-muted-foreground">Messages are private and anonymous.</p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">{messages.length} {messages.length === 1 ? 'message' : 'messages'}</span>
        </div>
        {messages.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {messages.map((message) => (
              <MessageCard
                key={message._id.toString()}
                message={message}
                onMessageDelete={handleDeleteMessage}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-card/70 px-6 py-14 text-center backdrop-blur-sm">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Inbox className="h-6 w-6" /></span>
            <h3 className="mt-5 text-lg font-bold">Your inbox is waiting</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Share your link with friends. Their anonymous messages will show up right here.</p>
          </div>
        )}
      </section>
    </main>
  );
}
