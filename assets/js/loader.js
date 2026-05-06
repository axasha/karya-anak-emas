/**
 * KARYA ANAK EMAS - COMPONENT LOADER
 * Loads reusable components (navbar, footer) dynamically
 * Version: 1.0.0
 */

// Configuration
const COMPONENTS_CONFIG = {
  navbar: {
    id: "navbar-container",
    path: "../components/navbar.html",
    fallbackPath: "../../components/navbar.html",
  },
  footer: {
    id: "footer-container",
    path: "../components/footer.html",
    fallbackPath: "../../components/footer.html",
  },
};

// Detect current path depth
function getPathDepth() {
  const path = window.location.pathname;
  const isInPages = path.includes("/pages/");
  const isInRoot =
    path === "/" || path.endsWith("index.html") || path === "/index.html";

  if (isInRoot) {
    return "root";
  } else if (isInPages) {
    return "pages";
  }
  return "root";
}

// Get correct component path
function getComponentPath(componentName) {
  const depth = getPathDepth();
  const component = COMPONENTS_CONFIG[componentName];

  if (!component) return null;

  if (depth === "pages") {
    return component.fallbackPath;
  }
  return component.path;
}

// Load single component
async function loadComponent(componentName) {
  return new Promise(async (resolve, reject) => {
    const component = COMPONENTS_CONFIG[componentName];
    if (!component) {
      console.error(`Component ${componentName} not found in config`);
      reject(new Error(`Component ${componentName} not found`));
      return;
    }

    const container = document.getElementById(component.id);
    if (!container) {
      console.warn(`Container for ${componentName} not found, skipping...`);
      resolve();
      return;
    }

    const path = getComponentPath(componentName);
    if (!path) {
      console.error(`Path for ${componentName} not found`);
      reject(new Error(`Path for ${componentName} not found`));
      return;
    }

    try {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const html = await response.text();
      container.innerHTML = html;

      // Execute any scripts inside the component
      const scripts = container.querySelectorAll("script");
      scripts.forEach((oldScript) => {
        const newScript = document.createElement("script");
        if (oldScript.src) {
          newScript.src = oldScript.src;
        } else {
          newScript.textContent = oldScript.textContent;
        }
        document.body.appendChild(newScript);
        oldScript.remove();
      });

      console.log(`✅ Component loaded: ${componentName}`);
      resolve();
    } catch (error) {
      console.error(`❌ Failed to load ${componentName}:`, error);

      // Show fallback content
      container.innerHTML = `<div style="padding: 20px; text-align: center; background: #f5f5f5;">
                <p>⚠️ Gagal memuat ${componentName}. Silakan refresh halaman.</p>
            </div>`;
      reject(error);
    }
  });
}

// Load all components
async function loadAllComponents() {
  console.log("🔄 Loading components...");

  try {
    await Promise.all([loadComponent("navbar"), loadComponent("footer")]);
    console.log("✅ All components loaded successfully");

    // Dispatch event that components are ready
    const event = new CustomEvent("componentsLoaded");
    document.dispatchEvent(event);
  } catch (error) {
    console.error("❌ Error loading components:", error);
  }
}

// Initialize loading
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadAllComponents);
} else {
  loadAllComponents();
}

// Export for debugging (optional)
window.componentLoader = {
  loadComponent,
  loadAllComponents,
  getPathDepth,
  config: COMPONENTS_CONFIG,
};
