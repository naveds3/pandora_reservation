// Default glossary & user guide content per IIS Portal section
// Admins can edit any section using the built-in Rich Content Editor (persisted to localStorage).

export const USER_GUIDE_STORAGE_KEY = 'pandora_iis_user_guide_sections_v1';

export const initialUserGuideSections = [
  {
    id: 'stock-reservation',
    title: 'Stock Reservation',
    subtitle: 'Inventory buffers, 3-level hierarchy, E-Com Available formulas & Bypass Mode',
    category: 'Core Portal Module',
    icon: 'SlidersHorizontal',
    badge: 'Live Module',
    lastUpdated: '2026-12-08 18:30',
    updatedBy: 'Naved Siddiqui',
    content: `
      <h2>Stock Reservation — Page Guide &amp; Glossary</h2>
      <p>The <strong>Stock Reservation</strong> screen controls how much physical store stock is protected for <em>Store Walk-in Customers</em> before remaining units are shared with the E-Commerce Website (OMS).</p>

      <h3>Key Column &amp; Screen Terminologies</h3>
      <table>
        <thead>
          <tr>
            <th>Term / Column</th>
            <th>Plain-Language Meaning</th>
            <th>Formula / Rule</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>ON HAND (SELLABLE)</strong></td>
            <td>Total physical sellable units currently sitting in the store inventory system (excludes damaged or non-sellable stock).</td>
            <td>Live inventory feed per SKU &amp; Store</td>
          </tr>
          <tr>
            <td><strong>OPEN DEMAND (OPEN ORDER)</strong></td>
            <td>Units already committed to active online / Click &amp; Collect orders waiting to be picked or packed at the store.</td>
            <td>Sum of unfulfilled open order quantities</td>
          </tr>
          <tr>
            <td><strong>STORE AVAILABLE</strong></td>
            <td>Stock genuinely free on the shop floor after setting aside units already promised to open C&amp;C orders.</td>
            <td><code>On Hand (Sellable) - Open Demand</code></td>
          </tr>
          <tr>
            <td><strong>RESERVATION (QTY)</strong></td>
            <td>Safety buffer reserved exclusively for walk-in shoppers. Inherits from <span style="color: #c9192e;"><strong>P1 SKU</strong></span> &rarr; <span style="color: #1d4ed8;"><strong>P2 Store</strong></span> &rarr; <strong>P3 Market</strong>.</td>
            <td><code>SKU Override ?? Store Default ?? Market Default</code></td>
          </tr>
          <tr>
            <td><strong>E-COM AVAILABLE</strong></td>
            <td>Final stock count broadcast to the Pandora E-Commerce Website (OMS) for online purchase.</td>
            <td><code>Max(0, On Hand - Reservation)</code> (or exact <code>On Hand</code> when Reservation is OFF)</td>
          </tr>
        </tbody>
      </table>

      <h3>3-Level Reservation Priority Hierarchy</h3>
      <ul>
        <li><span style="color: #c9192e;"><strong>Level 1 — SKU Override (Top Priority):</strong></span> Applies only to a single SKU in a store. Always takes precedence over Store and Market defaults.</li>
        <li><span style="color: #1d4ed8;"><strong>Level 2 — Store Default (Medium Priority):</strong></span> Applies to all SKUs in a chosen store unless a SKU Override exists. Setting Store Reserve Qty to <em>Null</em> falls back to the Market Default.</li>
        <li><strong>Level 3 — Market Default (Base Default):</strong> Applies across every store in a market (e.g., Australia = 5) when neither SKU nor Store rules are set.</li>
      </ul>

      <h3>Reservation Logic Toggle (ON / OFF Bypass Mode)</h3>
      <p>Use the <strong>Reservation Logic</strong> switch in the page header to turn reservation <span style="color: #059669;"><strong>ON</strong></span> (normal buffer protection) or <span style="color: #d97706;"><strong>OFF</strong></span> (Bypass Mode). In Bypass Mode, saved rules are preserved safely while exact <strong>ON HAND (SELLABLE)</strong> counts are sent directly to OMS.</p>
      <p>For operational escalation, visit the <a href="https://pandora.net" target="_blank" rel="noopener noreferrer">Pandora Retail Operations Portal</a>.</p>
    `
  },
  {
    id: 'order-tracking',
    title: 'Order Tracking',
    subtitle: 'OMS order statuses, Click & Collect (C&C), Ship-from-Store & dispatch terms',
    category: 'Fulfillment Module',
    icon: 'PackageCheck',
    badge: 'Glossary Ready',
    lastUpdated: '2026-12-08 17:45',
    updatedBy: 'Naved Siddiqui',
    content: `
      <h2>Order Tracking — Page Guide &amp; Glossary</h2>
      <p>The <strong>Order Tracking</strong> screen displays customer e-commerce orders routed to retail stores for fulfillment and tracks their synchronization status with the <strong>Order Management System (OMS)</strong>.</p>

      <h3>Common Terms &amp; Order Statuses</h3>
      <table>
        <thead>
          <tr>
            <th>Term / Status</th>
            <th>Definition for Business Users</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>OMS (Order Management System)</strong></td>
            <td>Central Pandora platform that receives website orders and decides which warehouse or store fulfills each item.</td>
          </tr>
          <tr>
            <td><span style="color: #059669;"><strong>OMS Confirmed</strong></span></td>
            <td>Stock has been successfully locked at the assigned store and the order is confirmed for fulfillment.</td>
          </tr>
          <tr>
            <td><span style="color: #d97706;"><strong>Pending Dispatch</strong></span></td>
            <td>The store has reserved the item, and the parcel is awaiting carrier pickup or customer collection.</td>
          </tr>
          <tr>
            <td><strong>C&amp;C (Click &amp; Collect)</strong></td>
            <td>An online order placed by a customer to pick up physically at a chosen Pandora boutique.</td>
          </tr>
          <tr>
            <td><strong>SFS (Ship-from-Store)</strong></td>
            <td>An online home-delivery order fulfilled and shipped directly from a retail store's stockroom instead of a central warehouse.</td>
          </tr>
          <tr>
            <td><strong>Reserved Qty</strong></td>
            <td>Number of units currently earmarked for that specific open order until it is picked up or dispatched.</td>
          </tr>
        </tbody>
      </table>

      <h3>Helpful Tips</h3>
      <ul>
        <li>Orders in <strong>Pending Dispatch</strong> still contribute to <em>Open Demand (Open Order)</em> on the Stock Reservation screen until dispatch confirmation is posted.</li>
        <li>Need to verify carrier tracking standards? Refer to the <a href="https://pandora.net" target="_blank" rel="noopener noreferrer">Pandora Fulfillment Playbook</a>.</li>
      </ul>
    `
  },
  {
    id: 'global-inventory',
    title: 'Global Inventory',
    subtitle: 'Cross-market stock visibility, Global ATP, sync health & inventory feeds',
    category: 'Analytics Module',
    icon: 'Database',
    badge: 'Glossary Ready',
    lastUpdated: '2026-12-08 17:20',
    updatedBy: 'Naved Siddiqui',
    content: `
      <h2>Global Inventory — Page Guide &amp; Glossary</h2>
      <p>The <strong>Global Inventory</strong> overview aggregates real-time stock positions, reserved buffers, and synchronization health across all active Pandora markets.</p>

      <h3>Key Inventory Terminologies</h3>
      <table>
        <thead>
          <tr>
            <th>Term</th>
            <th>Plain-Language Explanation</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Active Global Markets</strong></td>
            <td>Regions currently connected to the IIS Portal (e.g., Australia and New Zealand live; US, UK, and Germany upcoming).</td>
          </tr>
          <tr>
            <td><strong>Total Reserved Stock</strong></td>
            <td>Combined sum of all units currently protected across stores by active SKU, Store, and Market reservation rules.</td>
          </tr>
          <tr>
            <td><strong>OMS Sync Uptime</strong></td>
            <td>Percentage of time inventory updates from IIS have been successfully delivered to the E-Commerce Website (OMS) without delay.</td>
          </tr>
          <tr>
            <td><strong>ATP (Available to Promise)</strong></td>
            <td>Net sellable inventory that can be promised to an online shopper without risking overselling.</td>
          </tr>
          <tr>
            <td><strong>Inventory Reconciliation</strong></td>
            <td>Scheduled verification ensuring physical store counts match IIS and OMS records after store close.</td>
          </tr>
        </tbody>
      </table>

      <p><em>Note:</em> If <strong>OMS Sync Uptime</strong> drops below <span style="color: #c9192e;"><strong>99.5%</strong></span>, contact the IIS Support Desk via <a href="https://pandora.net" target="_blank" rel="noopener noreferrer">ServiceNow Support</a>.</p>
    `
  },
  {
    id: 'supply-rules',
    title: 'Supply Rules',
    subtitle: 'Automated safety buffers, peak season caps & allocation policy jargon',
    category: 'Configuration Module',
    icon: 'Layers',
    badge: 'Glossary Ready',
    lastUpdated: '2026-12-08 16:50',
    updatedBy: 'Naved Siddiqui',
    content: `
      <h2>Supply Rules — Page Guide &amp; Glossary</h2>
      <p>The <strong>Supply Rules</strong> section governs automated allocation guardrails that protect retail boutiques during high-traffic campaigns and holiday peaks.</p>

      <h3>Policy &amp; Rule Terminologies</h3>
      <table>
        <thead>
          <tr>
            <th>Rule / Term</th>
            <th>What It Does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Default Safety Reserve Rule</strong></td>
            <td>Maintains a minimum percentage buffer of stock in-store for high-velocity categories (such as rings and charms) before publishing availability online.</td>
          </tr>
          <tr>
            <td><strong>Peak Season Reservation Guard</strong></td>
            <td>Places an automatic upper limit on how many units a boutique can ship for online orders during flash sales or peak trading days.</td>
          </tr>
          <tr>
            <td><strong>Max E-Com Allocation Cap</strong></td>
            <td>Hard ceiling on daily online units fulfillable by a single store location to prevent stockroom congestion.</td>
          </tr>
          <tr>
            <td><strong>Store Walk-in Priority</strong></td>
            <td>Pandora's core retail rule ensuring physical store visitors always get 1st access to protected safety stock.</td>
          </tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'general-iis',
    title: 'IIS Portal A–Z Acronyms',
    subtitle: 'Quick reference for non-IIS Pandora teams covering common acronyms & jargon',
    category: 'General Reference',
    icon: 'BookOpen',
    badge: 'Recommended Start',
    lastUpdated: '2026-12-08 16:15',
    updatedBy: 'Naved Siddiqui',
    content: `
      <h2>IIS Portal — General A–Z Terminology Glossary</h2>
      <p>New to the <strong>Inventory Integration System (IIS)</strong>? Use this quick-reference glossary to decode technical acronyms you will encounter across Pandora's inventory screens.</p>

      <table>
        <thead>
          <tr>
            <th>Acronym / Term</th>
            <th>Full Name</th>
            <th>Simple Explanation</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>IIS</strong></td>
            <td>Inventory Integration System</td>
            <td>The central bridge between store inventory, reservation rules, and Pandora's e-commerce platform.</td>
          </tr>
          <tr>
            <td><strong>OMS</strong></td>
            <td>Order Management System</td>
            <td>System powering online checkout availability and routing customer orders to stores or warehouses.</td>
          </tr>
          <tr>
            <td><strong>SKU</strong></td>
            <td>Stock Keeping Unit</td>
            <td>Unique product code identifying a specific Pandora item and size (e.g., <code>186251CZ-54</code>).</td>
          </tr>
          <tr>
            <td><strong>C&amp;C</strong></td>
            <td>Click &amp; Collect</td>
            <td>Buy online, pick up in-store fulfillment option.</td>
          </tr>
          <tr>
            <td><strong>POS</strong></td>
            <td>Point of Sale</td>
            <td>In-store register and retail inventory system tracking physical boutique sales.</td>
          </tr>
          <tr>
            <td><strong>NULL (Inherited)</strong></td>
            <td>No Explicit Override</td>
            <td>Indicates a SKU or Store has no manual override and automatically inherits the next level's default reservation.</td>
          </tr>
        </tbody>
      </table>
    `
  }
];

/**
 * Basic HTML sanitizer for Admin-authored glossary content.
 * Strips script/iframe/object/style tags, inline event handlers, and javascript: URLs.
 */
export function sanitizeGlossaryHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return dirtyHtml;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(dirtyHtml, 'text/html');

  const blockedTags = ['script', 'iframe', 'object', 'embed', 'form', 'style', 'meta', 'link'];
  blockedTags.forEach((tag) => {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  });

  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
      } else if ((name === 'href' || name === 'src') && val.startsWith('javascript:')) {
        el.removeAttribute(attr.name);
      }
    });

    if (el.tagName === 'A') {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });

  return doc.body.innerHTML;
}

export function loadUserGuideSections() {
  try {
    const raw = window.localStorage.getItem(USER_GUIDE_STORAGE_KEY);
    if (!raw) return initialUserGuideSections;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to defaults if localStorage is unavailable or malformed
  }
  return initialUserGuideSections;
}

export function saveUserGuideSections(sections) {
  try {
    window.localStorage.setItem(USER_GUIDE_STORAGE_KEY, JSON.stringify(sections));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}
