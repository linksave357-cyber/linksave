<script>
  export let platform = '';
  export let className = 'w-4 h-4 shrink-0';
  const uid = Math.random().toString(36).slice(2, 8);
</script>

{#if platform === 'instagram'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ig-grad-{uid}" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f09433" />
        <stop offset="25%" stop-color="#e6683c" />
        <stop offset="50%" stop-color="#dc2743" />
        <stop offset="75%" stop-color="#cc2366" />
        <stop offset="100%" stop-color="#bc1888" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="6" fill="url(#ig-grad-{uid})" />
    <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#fff" stroke-width="1.8" />
    <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" stroke-width="1.8" />
    <circle cx="15.8" cy="8.2" r="0.9" fill="#fff" />
  </svg>
{:else if platform === 'facebook'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#1877F2" />
    <path d="M16.67 15.47l.53-3.47h-3.33V9.75c0-.95.46-1.87 1.96-1.87H17.3V4.92s-1.38-.24-2.7-.24c-2.75 0-4.55 1.67-4.55 4.69V12H7.04v3.47h3.01v8.39a12.1 12.1 0 0 0 3.72 0v-8.39h2.9z" fill="#fff" />
  </svg>
{:else if platform === 'linkedin'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="4" fill="#0A66C2" />
    <path d="M7.5 19H4.6V9.7h2.9V19zM6.05 8.45a1.68 1.68 0 1 1 0-3.36 1.68 1.68 0 0 1 0 3.36zM19.4 19h-2.9v-4.53c0-1.08-.02-2.47-1.5-2.47-1.51 0-1.74 1.18-1.74 2.39V19h-2.9V9.7h2.78v1.27h.04c.39-.73 1.33-1.5 2.74-1.5 2.93 0 3.48 1.93 3.48 4.44V19z" fill="#fff" />
  </svg>
{:else if platform === 'tiktok'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" fill="#25F4EE" transform="translate(-0.7,-0.7)" />
    <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" fill="#FE2C55" transform="translate(0.7,0.7)" />
    <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" fill="#fff" />
  </svg>
{:else if platform === 'pinterest'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#E60023" />
    <path d="M12.2 5.2C8.3 5.2 6.3 7.8 6.3 10.6c0 1.3.7 2.9 1.8 3.4.2.1.3 0 .3-.2l.3-1.1c0-.1 0-.2-.1-.3-.4-.4-.6-1.1-.6-1.8 0-1.8 1.4-3.5 3.7-3.5 2 0 3.3 1.3 3.3 3.2 0 2.2-1.1 3.7-2.5 3.7-.8 0-1.4-.7-1.2-1.5.2-.9.7-1.9.7-2.6 0-.6-.3-1.1-1-1.1-.8 0-1.4.8-1.4 1.9 0 .7.2 1.2.2 1.2l-1 4.1c-.2 1-.1 2.2 0 2.5 0 .1.1.1.2 0 .1-.1 1.1-1.5 1.4-2.5l.5-1.9c.3.5 1.1.9 1.9.9 2.5 0 4.3-2.3 4.3-5.3 0-2.8-2.4-4.9-5.6-4.9z" fill="#fff" />
  </svg>
{:else if platform === 'x'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="5" fill="#000" stroke="#334155" stroke-width="1" />
    <path d="M16.99 5h2.46l-5.37 6.14L20.4 19h-4.95l-3.88-5.07L7.13 19H4.67l5.74-6.56L4.35 5h5.08l3.51 4.64L16.99 5zm-.86 12.56h1.36L8.68 6.36H7.22l8.91 11.2z" fill="#fff" />
  </svg>
{:else if platform === 'snapchat'}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="5" fill="#FFFC00" />
    <path d="M12 5.2c2.4 0 3.7 1.6 3.7 3.8v1.2c.3-.1.7-.2 1-.1.5.1.8.5.7.9-.1.4-.5.6-1 .8-.3.1-.5.2-.5.4 0 .2.2.5.7.9.8.6 1.6 1 2.2 1.1.3.1.4.3.4.5 0 .3-.3.6-.8.8-.4.2-.8.3-1 .5-.2.2-.2.5-.4.7-.1.2-.4.3-.8.3-.4 0-.9-.1-1.4-.1-.6 0-1 .2-1.5.5-.5.3-1 .6-1.3.6-.3 0-.8-.3-1.3-.6-.5-.3-.9-.5-1.5-.5-.5 0-1 .1-1.4.1-.4 0-.7-.1-.8-.3-.2-.2-.2-.5-.4-.7-.2-.2-.6-.3-1-.5-.5-.2-.8-.5-.8-.8 0-.2.1-.4.4-.5.6-.1 1.4-.5 2.2-1.1.5-.4.7-.7.7-.9 0-.2-.2-.3-.5-.4-.5-.2-.9-.4-1-.8-.1-.4.2-.8.7-.9.3-.1.7 0 1 .1V9c0-2.2 1.3-3.8 3.7-3.8z" fill="#fff" stroke="#000" stroke-width="1.1" stroke-linejoin="round" />
  </svg>
{:else}
  <svg class={className} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ls-grad-{uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#3b82f6" />
        <stop offset="100%" stop-color="#6366f1" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="6" fill="url(#ls-grad-{uid})" />
    <path d="M12 6v8m0 0l-3.5-3.5M12 14l3.5-3.5M7 17.5h10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
{/if}
