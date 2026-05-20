import React from 'react';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { ContentFrame } from '@/features/modules/lab/components/lab-frame';

const SHOWCASE_MARKDOWN = `
# Welcome to the Terminal

Welcome to RootCamp! If you have never used Linux or a terminal before, staring at a blank black screen can feel incredibly intimidating. 

It is important to know that the terminal is simply a way to have a direct, text-based conversation with your computer, rather than pointing and clicking with a mouse. By the end of this module, you will realize that the terminal is just a powerful, logical workspace.

\`\`\`callout
type: tip
The terminal is not just for experts — it's for anyone who wants more control, speed, and power.
\`\`\`

## Why Use the Terminal?

While graphical interfaces are great for many tasks, the terminal gives you superpowers.

\`\`\`cards
- icon: rocket
  title: Speed & Efficiency
  text: Execute tasks faster with simple commands and shortcuts.
  color: blue
- icon: lock
  title: Power & Control
  text: Manage your system, configure services, and automate workflows.
  color: green
- icon: terminal
  title: Remote Access
  text: Connect to servers and manage systems from anywhere.
  color: purple
- icon: code
  title: Essential for DevOps
  text: A must-have skill for developers, sysadmins, and security professionals.
  color: orange
\`\`\`

## Core Concepts to Keep in Mind

\`\`\`concepts
- icon: file-text
  title: Everything is a File
  text: In Linux, devices, settings, and data are represented as files.
- icon: users
  title: Case Sensitive
  text: "File.txt" and "file.txt" are different files.
- icon: terminal
  title: Commands are Tools
  text: Each command is a tool to interact with this system.
\`\`\`

\`\`\`callout
type: key-takeaway
icon: star
title: Key Takeaway
Don't fear the black screen. Embrace it. You're about to unlock a whole new world.
\`\`\`

## Layouts and Visuals

You can use the new layout system to create side-by-side content!

\`\`\`\`layout
:::col{7}

### About Linux

Linux is a family of open-source Unix-like operating systems based on the Linux kernel. 
It is typically packaged in a Linux distribution.

Distributions include the Linux kernel and supporting system software and libraries, 
many of which are provided by the GNU Project. 

\`\`\`callout
type: tip
Fun Fact: The mascot of Linux is a penguin named Tux!
\`\`\`

:::col{5}

\`\`\`image
src: https://images.unsplash.com/photo-1629654297299-c8506221ca97?q=80&w=1000&auto=format&fit=crop
alt: Linux Terminal
caption: The classic hacker terminal look.
aspect: 4/3
width: 500
\`\`\`

\`\`\`\`

`;

export default function MarkdownShowcase() {

  return (
    <div className="flex h-screen w-full overflow-hidden select-none bg-[#020611] p-4 gap-4 text-cyan-50 font-exo">

      <ContentFrame className="flex-1 min-w-0 max-w-4xl mx-auto h-full">
        <div className="flex flex-col h-full w-full">
          {/* Main content row */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Learning content side */}
            <div className="flex flex-col min-w-0 overflow-hidden flex-1">
              <div className="flex-1 overflow-y-auto lab-scrollbar px-8 pt-8 pb-12">
                <MarkdownRenderer content={SHOWCASE_MARKDOWN} />
              </div>
            </div>
          </div>
        </div>
      </ContentFrame>
    </div>
  );
}
