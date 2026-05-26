tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary-fixed-dim": "#afc8f0",
        "tertiary-container": "#001e41",
        "on-secondary": "#ffffff",
        "on-tertiary": "#ffffff",
        "on-tertiary-fixed": "#001b3c",
        "on-error-container": "#93000a",
        "primary": "#000613",
        "surface-container": "#eeeef0",
        "on-background": "#1a1c1e",
        "secondary-fixed": "#e0e3e7",
        "background": "#f9f9fc",
        "on-primary-fixed": "#001c3a",
        "surface-container-high": "#e8e8ea",
        "on-primary": "#ffffff",
        "error-container": "#ffdad6",
        "on-surface": "#1a1c1e",
        "surface-container-low": "#f3f3f6",
        "on-tertiary-container": "#6487bf",
        "on-primary-fixed-variant": "#2f486a",
        "on-secondary-fixed": "#181c1f",
        "outline-variant": "#c4c6cf",
        "secondary-container": "#dde0e4",
        "secondary-fixed-dim": "#c3c7cb",
        "surface-container-lowest": "#ffffff",
        "on-error": "#ffffff",
        "primary-fixed": "#d4e3ff",
        "on-surface-variant": "#43474e",
        "secondary": "#5b5f62",
        "inverse-on-surface": "#f0f0f3",
        "on-secondary-fixed-variant": "#43474b",
        "surface-dim": "#dadadc",
        "primary-container": "#001f3f",
        "on-tertiary-fixed-variant": "#1f477b",
        "surface-bright": "#f9f9fc",
        "surface-tint": "#476083",
        "on-secondary-container": "#5f6367",
        "on-primary-container": "#6f88ad",
        "error": "#ba1a1a",
        "tertiary-fixed-dim": "#a7c8ff",
        "inverse-primary": "#afc8f0",
        "surface-variant": "#e2e2e5",
        "inverse-surface": "#2f3133",
        "tertiary": "#000512",
        "surface": "#f9f9fc",
        "outline": "#74777f",
        "surface-container-highest": "#e2e2e5",
        "tertiary-fixed": "#d5e3ff"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "gutter": "24px",
        "margin-mobile": "20px",
        "container-max": "1280px",
        "margin-desktop": "64px",
        "unit": "8px"
      },
      fontFamily: {
        "body-lg": ["Inter"],
        "body-md": ["Inter"],
        "headline-xl": ["Inter"],
        "headline-md": ["Inter"],
        "headline-lg": ["Inter"],
        "headline-xl-mobile": ["Inter"],
        "label-md": ["Inter"],
        "label-sm": ["Inter"]
      },
      fontSize: {
        "body-lg": ["18px", {"lineHeight": "28px", "fontWeight": "400"}],
        "body-md": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
        "headline-xl": ["48px", {"lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
        "headline-md": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
        "headline-lg": ["32px", {"lineHeight": "40px", "letterSpacing": "-0.01em", "fontWeight": "600"}],
        "headline-xl-mobile": ["32px", {"lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
        "label-md": ["14px", {"lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "500"}],
        "label-sm": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600"}]
      }
    }
  }
};
