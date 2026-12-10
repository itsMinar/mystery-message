'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import messages from '@/constants/messages.json';
import Autoplay from 'embla-carousel-autoplay';
import { MessageCircle, Quote } from 'lucide-react';

export default function CarouselMessages() {
  return (
    <Carousel
      plugins={[Autoplay({ delay: 2000 })]}
      className="w-full"
    >
      <CarouselContent>
        {messages.map((message, index) => (
          <CarouselItem key={index} className="px-2 pb-2">
            <Card className="min-h-52 overflow-hidden rounded-3xl border-border/70 bg-gradient-to-br from-white to-violet-50/70 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-bold">{message.title}</CardTitle>
                  <Quote className="h-5 w-5 text-primary/40" />
                </div>
              </CardHeader>
              <CardContent className="flex items-start gap-3">
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="leading-7 text-foreground/90">{message.content}</p>
                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    {message.received}
                  </p>
                </div>
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
