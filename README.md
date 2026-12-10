# Mystery Message

## Overview

The Mystery Message is a full stack Anonymous Messaging app that allows users to
send and receive messages without revealing their identities. The project aims
to provide a secure and anonymous way for individuals to communicate, ensuring
privacy and confidentiality.

## Features

- **Anonymous Messaging**: Send and receive messages without revealing your
  identity.
- **User-Friendly Interface**: Easy-to-use interface for seamless communication.
- **Cross-Platform**: Accessible from various devices, including desktops and
  mobile devices.

## API runtime

The application APIs use Next.js experimental Go Route Handlers, enabled with
`experimental.goRoutes` in `next.config.mjs`. Go 1.24 or newer must be available
on `PATH` when running the development server or production build. The
NextAuth endpoint remains a TypeScript route; the other API handlers are Go
routes under `src/app/api`.

Use the existing `.env.sample` as a reference for the required MongoDB, Resend,
and NextAuth environment variables.

## Screenshots

Here are some screenshots of the application:

### Home Page

![Home Page](screenshots/home.png)

### Dashboard Page

![Message Section](screenshots/dashboard.png)

### Send Message Page

![Compose Message](screenshots/send-message.png)
