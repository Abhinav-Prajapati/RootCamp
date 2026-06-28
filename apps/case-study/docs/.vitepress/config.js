import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "RootCamp Case Study",
  description: "An Interactive, Serverless, In-Browser Linux Learning Platform",
  themeConfig: {
    siteTitle: false,
    nav: [
      { text: 'Home', link: '/' }
    ],

    sidebar: [
      {
        text: 'Chapters',
        items: [
          { text: 'Chapter 1: Intro', link: '/' },
          { text: 'Chapter 2: The Core Problem', link: '/chapter-2' },
          { text: 'Chapter 3: Architecture', link: '/chapter-3' },
          { text: 'Chapter 4: The Engine', link: '/chapter-4' },
          { text: 'Chapter 5: Client-Side Grading', link: '/chapter-5' },
          { text: 'Chapter 6: Edge Infrastructure', link: '/chapter-6' },
          { text: 'Chapter 7: Course Builder', link: '/chapter-7' },
          { text: 'Chapter 8: Technical Hurdles', link: '/chapter-8' },
          { text: 'Chapter 9: Conclusion', link: '/chapter-9' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/abhinav-prajapati/rootcamp' }
    ]
  }
})
