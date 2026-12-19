import type { ComponentLayer } from "@/components/ui/ui-builder/types";

/**
 * Long sample page used by the editor example. It is organised into sections and uses every
 * component in the default registry (see `SAMPLE_PAGE_EXCLUDED` for the few that cannot render
 * standalone). `__tests__/sample-page.test.ts` validates structure, props and coverage.
 */

export const SAMPLE_PAGE_THEME: Record<string, string> = {
  "--background": "0 0% 100%",
  "--foreground": "240 10% 3.9%",
  "--card": "0 0% 100%",
  "--card-foreground": "240 10% 3.9%",
  "--popover": "0 0% 100%",
  "--popover-foreground": "240 10% 3.9%",
  "--primary": "142.1 76.2% 36.3%",
  "--primary-foreground": "355.7 100% 97.3%",
  "--secondary": "240 4.8% 95.9%",
  "--secondary-foreground": "240 5.9% 10%",
  "--muted": "240 4.8% 95.9%",
  "--muted-foreground": "240 3.8% 46.1%",
  "--accent": "240 4.8% 95.9%",
  "--accent-foreground": "240 5.9% 10%",
  "--destructive": "0 84.2% 60.2%",
  "--destructive-foreground": "0 0% 98%",
  "--border": "240 5.9% 90%",
  "--input": "240 5.9% 90%",
  "--ring": "142.1 76.2% 36.3%",
  "--chart-1": "12 76% 61%",
  "--chart-2": "173 58% 39%",
  "--chart-3": "197 37% 24%",
  "--chart-4": "43 74% 66%",
  "--chart-5": "27 87% 67%",
  "--radius": "0.5rem",
  "--color-background": "hsl(0 0% 100%)",
  "--color-foreground": "hsl(240 10% 3.9%)",
  "--color-card": "hsl(0 0% 100%)",
  "--color-card-foreground": "hsl(240 10% 3.9%)",
  "--color-popover": "hsl(0 0% 100%)",
  "--color-popover-foreground": "hsl(240 10% 3.9%)",
  "--color-primary": "hsl(142.1 76.2% 36.3%)",
  "--color-primary-foreground": "hsl(355.7 100% 97.3%)",
  "--color-secondary": "hsl(240 4.8% 95.9%)",
  "--color-secondary-foreground": "hsl(240 5.9% 10%)",
  "--color-muted": "hsl(240 4.8% 95.9%)",
  "--color-muted-foreground": "hsl(240 3.8% 46.1%)",
  "--color-accent": "hsl(240 4.8% 95.9%)",
  "--color-accent-foreground": "hsl(240 5.9% 10%)",
  "--color-destructive": "hsl(0 84.2% 60.2%)",
  "--color-destructive-foreground": "hsl(0 0% 98%)",
  "--color-border": "hsl(240 5.9% 90%)",
  "--color-input": "hsl(240 5.9% 90%)",
  "--color-ring": "hsl(142.1 76.2% 36.3%)",
  "--radius-lg": "0.5rem",
  "--radius-md": "calc(0.5rem - 2px)",
  "--radius-sm": "calc(0.5rem - 4px)",
  "color": "hsl(240 10% 3.9%)",
  "borderColor": "hsl(240 5.9% 90%)",
  "backgroundColor": "hsl(0 0% 100%)",
};

/**
 * Components left out of the sample page:
 * - Chart primitives need a Recharts chart context (and a `config`) and cannot be used standalone.
 * - The Resizable* components look their group up on the global `document`, which fails inside the
 *   editor's iframe canvas ("No group found") and renders an error panel there.
 */
export const SAMPLE_PAGE_EXCLUDED = [
  "ResizablePanelGroup",
  "ResizablePanel",
  "ResizableHandle",
  "ChartContainer",
  "ChartTooltip",
  "ChartTooltipContent",
  "ChartLegend",
  "ChartLegendContent",
];

type Props = ComponentLayer["props"];
type Children = ComponentLayer[] | string;

let counter = 0;
const nextId = () => `sample-${++counter}`;

const el = (type: string, props: Props = {}, children: Children = [], name?: string): ComponentLayer => ({
  id: nextId(),
  type,
  name: name ?? type,
  props,
  children,
});

const div = (className: string, children: Children = [], name?: string) => el("div", { className }, children, name);
const text = (value: string, className?: string) => el("span", className ? { className } : {}, value);
const h2 = (value: string) => el("h2", { className: "text-3xl font-semibold tracking-tight" }, value);
const p = (value: string, className = "text-muted-foreground") => el("p", { className }, value);

/** A labelled demo tile. */
const demo = (label: string, children: ComponentLayer[], className = "flex flex-wrap items-center gap-3") =>
  div("flex flex-col gap-3 rounded-lg border p-4", [
    el("span", { className: "text-xs font-medium uppercase tracking-wide text-muted-foreground" }, label),
    div(className, children, `${label} demo`),
  ], `${label}`);

/** A page section with a heading, description and demo tiles in a responsive grid. */
const section = (name: string, title: string, description: string, tiles: ComponentLayer[], columns = "md:grid-cols-2") =>
  div("flex flex-col gap-6", [
    div("flex flex-col gap-2", [h2(title), p(description)], `${name} header`),
    div(`grid grid-cols-1 gap-4 ${columns}`, tiles, `${name} grid`),
  ], name);

const btn = (label: string, props: Props = {}) => el("Button", props, label);
const icon = (iconName: string, className = "") => el("Icon", { iconName, size: "medium", ...(className ? { className } : {}) });

// ---------------------------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------------------------

const hero = () =>
  div("flex flex-col items-center gap-6 py-16 text-center", [
    el("Badge", { variant: "secondary" }, "Component showcase"),
    el("h1", { className: "text-5xl font-bold tracking-tight max-w-3xl" }, "Every building block, on one long page"),
    p("Scroll through sections for navigation, forms, data display, overlays, layout and charts. Click anything to edit it, or drag components in from the Add tab.", "max-w-2xl text-lg text-muted-foreground"),
    div("flex flex-wrap justify-center gap-3", [
      btn("Get started"),
      btn("Secondary", { variant: "secondary" }),
      btn("Outline", { variant: "outline" }),
      btn("Ghost", { variant: "ghost" }),
      btn("Link", { variant: "link" }),
      btn("Destructive", { variant: "destructive" }),
    ], "Hero actions"),
    el("a", { href: "/docs", className: "text-sm font-medium text-primary underline underline-offset-4" }, "Read the documentation"),
  ], "Hero");

const buttonsAndBadges = () =>
  section("Buttons and badges", "Buttons, badges and icons", "Actions, status labels and the icon set.", [
    demo("Button sizes", [
      btn("Small", { size: "sm" }),
      btn("Default"),
      btn("Large", { size: "lg" }),
      btn("Disabled", { disabled: true }),
      el("Button", { size: "icon", variant: "outline" }, [icon("Star")], "Icon button"),
    ]),
    demo("Badge variants", [
      el("Badge", {}, "Default"),
      el("Badge", { variant: "secondary" }, "Secondary"),
      el("Badge", { variant: "outline" }, "Outline"),
      el("Badge", { variant: "destructive" }, "Destructive"),
    ]),
    demo("Icons", [icon("Heart"), icon("Bell"), icon("Settings"), icon("Search"), icon("Download")]),
    demo("Toggle and toggle group", [
      el("Toggle", { variant: "outline" }, "Bold"),
      el("ToggleGroup", { type: "single", variant: "outline", defaultValue: "left" }, [
        el("ToggleGroupItem", { value: "left" }, "Left"),
        el("ToggleGroupItem", { value: "center" }, "Center"),
        el("ToggleGroupItem", { value: "right" }, "Right"),
      ]),
    ]),
    demo("Button group", [
      el("ButtonGroup", {}, [
        btn("Archive", { variant: "outline" }),
        el("ButtonGroupSeparator", {}, []),
        el("ButtonGroupText", {}, "12"),
        btn("Report", { variant: "outline" }),
      ]),
    ]),
    demo("Keyboard keys", [
      el("Kbd", {}, [el("KbdGroup", {}, [el("Kbd", {}, "⌘"), el("Kbd", {}, "K")])]),
      el("Spinner", {}, []),
      el("Skeleton", { className: "h-6 w-32" }, []),
    ]),
  ]);

const typography = () =>
  section("Typography and primitives", "Typography and HTML primitives", "Headings, text, lists, links, media and Markdown.", [
    demo("Headings and text", [
      div("flex flex-col gap-2", [
        el("h1", { className: "text-3xl font-bold" }, "Heading 1"),
        el("h2", { className: "text-2xl font-semibold" }, "Heading 2"),
        el("h3", { className: "text-xl font-semibold" }, "Heading 3"),
        el("p", {}, "A paragraph with an inline "),
        el("span", { className: "font-mono text-sm" }, "span"),
      ]),
    ], "flex flex-col gap-2"),
    demo("Lists and links", [
      el("ul", { className: "list-disc pl-6" }, [el("li", {}, "Unordered item"), el("li", {}, "Another item")]),
      el("ol", { className: "list-decimal pl-6" }, [el("li", {}, "First step"), el("li", {}, "Second step")]),
      el("a", { href: "/docs", className: "text-primary underline" }, "Documentation link"),
    ], "flex flex-col gap-3"),
    demo("Image and aspect ratio", [
      el("AspectRatio", { ratio: 16 / 9, className: "w-full overflow-hidden rounded-md bg-muted" }, [
        el("img", { src: "/demo-hero.svg", alt: "Demo artwork", className: "h-full w-full object-cover" }, []),
      ]),
    ], "w-full"),
    demo("Markdown", [
      el("Markdown", { className: "prose prose-sm" }, "### Markdown block\n\nSupports **bold**, *italic*, `code` and lists:\n\n- One\n- Two\n- Three"),
    ], "w-full"),
    demo("Code panel", [el("CodePanel", { className: "w-full" }, [])], "w-full"),
    demo("Native form elements", [
      el("form", { className: "flex w-full flex-col gap-2" }, [
        el("label", { htmlFor: "native-name", className: "text-sm font-medium" }, "Name"),
        el("input", { id: "native-name", type: "text", placeholder: "Plain input", className: "rounded-md border px-3 py-2 text-sm" }, []),
        el("textarea", { placeholder: "Plain textarea", rows: 3, className: "rounded-md border px-3 py-2 text-sm" }, []),
        el("select", { className: "rounded-md border px-3 py-2 text-sm" }, []),
        el("button", { type: "submit", className: "rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground" }, "Native button"),
      ]),
    ], "w-full"),
    demo("Embedded frame", [
      el("iframe", { src: "about:blank", title: "Embedded frame", width: 600, height: 120, className: "rounded-md border" }, []),
    ], "w-full"),
    demo("Separator", [
      div("flex w-full flex-col gap-3", [
        text("Above"),
        el("Separator", {}, []),
        text("Below"),
      ]),
    ], "w-full"),
  ]);

const navigation = () =>
  section("Navigation", "Navigation", "Breadcrumbs, menus, pagination and tabs.", [
    demo("Breadcrumb", [
      el("Breadcrumb", {}, [
        el("BreadcrumbList", {}, [
          el("BreadcrumbItem", {}, [el("BreadcrumbLink", { href: "#" }, "Home")]),
          el("BreadcrumbSeparator", {}, []),
          el("BreadcrumbItem", {}, [el("BreadcrumbEllipsis", {}, [])]),
          el("BreadcrumbSeparator", {}, []),
          el("BreadcrumbItem", {}, [el("BreadcrumbPage", {}, "Current page")]),
        ]),
      ]),
    ]),
    demo("Navigation menu", [
      el("NavigationMenu", {}, [
        el("NavigationMenuList", {}, [
          el("NavigationMenuItem", {}, [
            el("NavigationMenuTrigger", {}, "Products"),
            el("NavigationMenuContent", {}, [el("NavigationMenuLink", { className: "block p-3" }, "Analytics")]),
          ]),
          el("NavigationMenuItem", {}, [el("NavigationMenuLink", { className: "px-3" }, "Pricing")]),
          el("NavigationMenuIndicator", {}, []),
        ]),
        el("NavigationMenuViewport", {}, []),
      ]),
    ]),
    demo("Menubar", [
      el("Menubar", {}, [
        el("MenubarMenu", {}, [
          el("MenubarTrigger", {}, "File"),
          el("MenubarContent", {}, [
            el("MenubarLabel", {}, "Document"),
            el("MenubarItem", {}, [text("New tab"), el("MenubarShortcut", {}, "⌘T")]),
            el("MenubarSeparator", {}, []),
            el("MenubarCheckboxItem", { checked: true }, "Show toolbar"),
            el("MenubarRadioGroup", { value: "compact" }, [
              el("MenubarRadioItem", { value: "compact" }, "Compact"),
              el("MenubarRadioItem", { value: "comfortable" }, "Comfortable"),
            ]),
            el("MenubarGroup", {}, [el("MenubarItem", {}, "Print")]),
            el("MenubarSub", {}, [
              el("MenubarSubTrigger", {}, "Share"),
              el("MenubarSubContent", {}, [el("MenubarItem", {}, "Email link")]),
            ]),
          ]),
        ]),
      ]),
    ]),
    demo("Pagination", [
      el("Pagination", {}, [
        el("PaginationContent", {}, [
          el("PaginationItem", {}, [el("PaginationPrevious", { href: "#" }, [])]),
          el("PaginationItem", {}, [el("PaginationLink", { href: "#", isActive: true }, "1")]),
          el("PaginationItem", {}, [el("PaginationLink", { href: "#" }, "2")]),
          el("PaginationItem", {}, [el("PaginationEllipsis", {}, [])]),
          el("PaginationItem", {}, [el("PaginationNext", { href: "#" }, [])]),
        ]),
      ]),
    ]),
    demo("Tabs", [
      el("Tabs", { defaultValue: "account", className: "w-full" }, [
        el("TabsList", {}, [
          el("TabsTrigger", { value: "account" }, "Account"),
          el("TabsTrigger", { value: "password" }, "Password"),
        ]),
        el("TabsContent", { value: "account" }, [p("Make changes to your account here.")]),
        el("TabsContent", { value: "password" }, [p("Change your password here.")]),
      ]),
    ], "w-full"),
  ]);

const forms = () =>
  section("Forms and inputs", "Forms and inputs", "Text fields, selection controls, sliders, pickers and field layout.", [
    demo("Inputs", [
      div("flex w-full flex-col gap-2", [
        el("Label", { htmlFor: "sample-email" }, "Email"),
        el("Input", { id: "sample-email", type: "email", placeholder: "m@example.com" }, []),
        el("Label", { htmlFor: "sample-bio" }, "Bio"),
        el("Textarea", { id: "sample-bio", placeholder: "Tell us about yourself", rows: 3 }, []),
      ]),
    ], "w-full"),
    demo("Checkbox, switch and radio", [
      div("flex flex-col gap-3", [
        div("flex items-center gap-2", [el("Checkbox", { id: "sample-terms", defaultChecked: true }, []), el("Label", { htmlFor: "sample-terms" }, "Accept terms")]),
        div("flex items-center gap-2", [el("Switch", { id: "sample-notify", defaultChecked: true }, []), el("Label", { htmlFor: "sample-notify" }, "Notifications")]),
        el("RadioGroup", { defaultValue: "comfortable", className: "flex flex-row items-center gap-3" }, [
          el("RadioGroupItem", { value: "default", id: "sample-r1" }, []),
          el("Label", { htmlFor: "sample-r1" }, "Default"),
          el("RadioGroupItem", { value: "comfortable", id: "sample-r2" }, []),
          el("Label", { htmlFor: "sample-r2" }, "Comfortable"),
        ]),
      ]),
    ]),
    demo("Select", [
      el("Select", { defaultValue: "apple" }, [
        el("SelectTrigger", { className: "w-48" }, [el("SelectValue", { placeholder: "Pick a fruit" }, [])]),
        el("SelectContent", {}, [
          el("SelectGroup", {}, [
            el("SelectLabel", {}, "Fruits"),
            el("SelectItem", { value: "apple" }, "Apple"),
            el("SelectItem", { value: "banana" }, "Banana"),
          ]),
          el("SelectSeparator", {}, []),
          el("SelectItem", { value: "other" }, "Something else"),
        ]),
      ]),
    ]),
    demo("Slider and progress", [
      div("flex w-full flex-col gap-4", [
        el("Slider", { defaultValue: [40], max: 100, step: 1 }, []),
        el("Progress", { value: 65 }, []),
      ]),
    ], "w-full"),
    demo("One-time password", [
      el("InputOTP", { maxLength: 6 }, [
        el("InputOTPGroup", {}, [
          el("InputOTPSlot", { index: 0 }, []),
          el("InputOTPSlot", { index: 1 }, []),
          el("InputOTPSlot", { index: 2 }, []),
          el("InputOTPSeparator", {}, []),
          el("InputOTPSlot", { index: 3 }, []),
          el("InputOTPSlot", { index: 4 }, []),
          el("InputOTPSlot", { index: 5 }, []),
        ]),
      ]),
    ]),
    demo("Input group", [
      el("InputGroup", {}, [
        el("InputGroupAddon", { align: "inline-start" }, "Web"),
        el("InputGroupText", {}, "https://"),
        el("InputGroupInput", { placeholder: "example.com" }, []),
        el("InputGroupButton", { variant: "secondary" }, "Go"),
      ]),
      el("InputGroup", {}, [el("InputGroupTextarea", { placeholder: "Write a message" }, [])]),
    ], "flex w-full flex-col gap-3"),
    demo("Calendar", [el("Calendar", { mode: "single", showOutsideDays: true }, [])]),
    demo("Field layout", [
      el("Field", { orientation: "vertical", className: "w-full" }, [
        el("FieldSet", {}, [
          el("FieldLegend", {}, "Profile"),
          el("FieldGroup", {}, [el("FieldSeparator", {}, "Contact")]),
        ]),
        el("FieldLabel", {}, "Display name"),
        el("FieldTitle", {}, "Public name"),
        el("FieldContent", {}, [el("Input", { placeholder: "Ada Lovelace" }, [])]),
        el("FieldDescription", {}, "Shown on your public profile."),
        el("FieldError", {}, "Display name is required."),
      ]),
    ], "w-full"),
  ]);

const dataDisplay = () =>
  section("Data display", "Data display", "Cards, tables, alerts, lists and expandable content.", [
    demo("Card", [
      el("Card", { className: "w-full" }, [
        el("CardHeader", {}, [el("CardTitle", {}, "Project Atlas"), el("CardDescription", {}, "Last updated 2 hours ago")]),
        el("CardContent", {}, [p("Cards group related content and actions.")]),
        el("CardFooter", {}, [btn("Open", { size: "sm" })]),
      ]),
    ], "w-full"),
    demo("Alert", [
      el("Alert", { className: "w-full" }, [el("AlertTitle", {}, "Heads up"), el("AlertDescription", {}, "You can add components from the Add tab.")]),
      el("Alert", { variant: "destructive", className: "w-full" }, [el("AlertTitle", {}, "Error"), el("AlertDescription", {}, "Something went wrong.")]),
    ], "flex w-full flex-col gap-3"),
    demo("Table", [
      el("Table", {}, [
        el("TableCaption", {}, "Recent invoices"),
        el("TableHeader", {}, [el("TableRow", {}, [el("TableHead", {}, "Invoice"), el("TableHead", {}, "Status"), el("TableHead", { className: "text-right" }, "Amount")])]),
        el("TableBody", {}, [
          el("TableRow", {}, [el("TableCell", {}, "INV-001"), el("TableCell", {}, "Paid"), el("TableCell", { className: "text-right" }, "$250.00")]),
          el("TableRow", {}, [el("TableCell", {}, "INV-002"), el("TableCell", {}, "Pending"), el("TableCell", { className: "text-right" }, "$150.00")]),
        ]),
        el("TableFooter", {}, [el("TableRow", {}, [el("TableCell", {}, "Total"), el("TableCell", {}, ""), el("TableCell", { className: "text-right" }, "$400.00")])]),
      ]),
    ], "w-full"),
    demo("Avatars", [
      el("Avatar", {}, [el("AvatarImage", { src: "/demo-hero.svg", alt: "Avatar" }, []), el("AvatarFallback", {}, "UB")]),
      el("Avatar", {}, [el("AvatarFallback", {}, "NA")]),
    ]),
    demo("Items", [
      el("Item", { variant: "outline", className: "w-full" }, [
        el("ItemHeader", {}, [el("ItemTitle", {}, "Header title"), el("ItemDescription", {}, "Header description")]),
        el("ItemMedia", { variant: "icon" }, [icon("Folder")]),
        el("ItemContent", {}, [el("ItemTitle", {}, "Documents"), el("ItemDescription", {}, "42 files")]),
        el("ItemActions", {}, [btn("View", { size: "sm", variant: "outline" })]),
        el("ItemGroup", {}, [el("ItemSeparator", {}, [])]),
        el("ItemFooter", {}, "Updated today"),
      ]),
    ], "w-full"),
    demo("Empty state", [
      el("Empty", {}, [
        el("EmptyHeader", {}, [
          el("EmptyMedia", { variant: "icon" }, [icon("Inbox")]),
          el("EmptyTitle", {}, "No messages"),
          el("EmptyDescription", {}, "You're all caught up."),
        ]),
        el("EmptyContent", {}, [btn("Compose", { size: "sm" })]),
      ]),
    ], "w-full"),
    demo("Accordion", [
      el("Accordion", { type: "single", collapsible: true, className: "w-full" }, [
        el("AccordionItem", { value: "a" }, [el("AccordionTrigger", {}, "Is it accessible?"), el("AccordionContent", {}, "Yes, it follows the WAI-ARIA pattern.")]),
        el("AccordionItem", { value: "b" }, [el("AccordionTrigger", {}, "Is it styled?"), el("AccordionContent", {}, "Yes, with Tailwind and shadcn/ui.")]),
      ]),
    ], "w-full"),
    demo("Collapsible", [
      el("Collapsible", { className: "w-full" }, [
        el("CollapsibleTrigger", {}, "Toggle details"),
        el("CollapsibleContent", {}, [p("Hidden details appear here.")]),
      ]),
    ], "w-full"),
    demo("Carousel", [
      el("Carousel", { className: "w-full max-w-xs mx-auto" }, [
        el("CarouselContent", {}, ["One", "Two", "Three"].map((n) =>
          el("CarouselItem", {}, [div("flex aspect-square items-center justify-center rounded-md border text-3xl font-semibold", [text(n)])]),
        )),
        el("CarouselPrevious", {}, []),
        el("CarouselNext", {}, []),
      ]),
    ], "w-full px-12"),
    demo("Scroll area", [
      el("ScrollArea", { className: "h-32 w-full rounded-md border p-3" }, [
        ...Array.from({ length: 8 }, (_, i) => p(`Scrollable line ${i + 1}`, "text-sm")),
        el("ScrollBar", { orientation: "vertical" }, []),
      ]),
    ], "w-full"),
  ]);

const overlays = () =>
  section("Overlays", "Overlays and menus", "Dialogs, sheets, popovers, tooltips and context menus. Triggers are shown; content opens in the live preview.", [
    demo("Dialog", [
      el("Dialog", {}, [
        el("DialogTrigger", {}, "Open dialog"),
        el("DialogContent", {}, [
          el("DialogHeader", {}, [el("DialogTitle", {}, "Edit profile"), el("DialogDescription", {}, "Make changes to your profile here.")]),
          el("DialogFooter", {}, [p("Footer content")]),
          el("DialogClose", {}, "Close"),
        ]),
      ]),
      el("AlertDialog", {}, [
        el("AlertDialogTrigger", {}, "Delete account"),
        el("AlertDialogContent", {}, [
          el("AlertDialogHeader", {}, [el("AlertDialogTitle", {}, "Are you sure?"), el("AlertDialogDescription", {}, "This action cannot be undone.")]),
          el("AlertDialogFooter", {}, [el("AlertDialogCancel", {}, "Cancel"), el("AlertDialogAction", {}, "Continue")]),
        ]),
      ]),
    ]),
    demo("Sheet and drawer", [
      el("Sheet", {}, [
        el("SheetTrigger", {}, "Open sheet"),
        el("SheetContent", { side: "right" }, [
          el("SheetHeader", {}, [el("SheetTitle", {}, "Settings"), el("SheetDescription", {}, "Adjust your preferences.")]),
          el("SheetFooter", {}, [p("Sheet footer")]),
          el("SheetClose", {}, "Done"),
        ]),
      ]),
      el("Drawer", {}, [
        el("DrawerTrigger", {}, "Open drawer"),
        el("DrawerContent", {}, [
          el("DrawerHeader", {}, [el("DrawerTitle", {}, "Move goal"), el("DrawerDescription", {}, "Set your daily activity goal.")]),
          el("DrawerFooter", {}, [el("DrawerClose", {}, "Cancel")]),
        ]),
      ]),
    ]),
    demo("Popover, hover card and tooltip", [
      el("Popover", {}, [el("PopoverTrigger", {}, "Open popover"), el("PopoverContent", {}, [p("Popover content", "text-sm")])]),
      el("HoverCard", {}, [el("HoverCardTrigger", {}, "Hover me"), el("HoverCardContent", {}, [p("Hover card content", "text-sm")])]),
      el("TooltipProvider", {}, [
        el("Tooltip", {}, [el("TooltipTrigger", {}, "Tooltip"), el("TooltipContent", {}, "Helpful hint")]),
      ]),
    ]),
    demo("Dropdown menu", [
      el("DropdownMenu", {}, [
        el("DropdownMenuTrigger", {}, "Open menu"),
        el("DropdownMenuContent", {}, [
          el("DropdownMenuLabel", {}, "My account"),
          el("DropdownMenuSeparator", {}, []),
          el("DropdownMenuGroup", {}, [
            el("DropdownMenuItem", {}, [text("Profile"), el("DropdownMenuShortcut", {}, "⇧⌘P")]),
            el("DropdownMenuCheckboxItem", { checked: true }, "Status bar"),
          ]),
          el("DropdownMenuRadioGroup", { value: "top" }, [
            el("DropdownMenuRadioItem", { value: "top" }, "Top"),
            el("DropdownMenuRadioItem", { value: "bottom" }, "Bottom"),
          ]),
          el("DropdownMenuSub", {}, [
            el("DropdownMenuSubTrigger", {}, "More"),
            el("DropdownMenuSubContent", {}, [el("DropdownMenuItem", {}, "Settings")]),
          ]),
        ]),
      ]),
    ]),
    demo("Context menu", [
      el("ContextMenu", {}, [
        el("ContextMenuTrigger", { className: "flex h-24 w-full items-center justify-center rounded-md border border-dashed text-sm" }, "Right-click here"),
        el("ContextMenuContent", {}, [
          el("ContextMenuLabel", {}, "Actions"),
          el("ContextMenuSeparator", {}, []),
          el("ContextMenuItem", {}, [text("Back"), el("ContextMenuShortcut", {}, "⌘[")]),
          el("ContextMenuCheckboxItem", { checked: true }, "Show bookmarks"),
          el("ContextMenuGroup", {}, [el("ContextMenuItem", {}, "Reload")]),
          el("ContextMenuRadioGroup", { value: "pedro" }, [
            el("ContextMenuRadioItem", { value: "pedro" }, "Pedro"),
            el("ContextMenuRadioItem", { value: "colm" }, "Colm"),
          ]),
          el("ContextMenuSub", {}, [
            el("ContextMenuSubTrigger", {}, "More tools"),
            el("ContextMenuSubContent", {}, [el("ContextMenuItem", {}, "Save page")]),
          ]),
        ]),
      ]),
    ], "w-full"),
    demo("Command palette", [
      el("Command", { className: "rounded-lg border shadow-md" }, [
        el("CommandInput", { placeholder: "Type a command or search…" }, []),
        el("CommandList", {}, [
          el("CommandEmpty", {}, "No results found."),
          el("CommandGroup", { heading: "Suggestions" }, [
            el("CommandItem", {}, [text("Calendar"), el("CommandShortcut", {}, "⌘C")]),
            el("CommandItem", {}, "Search emoji"),
          ]),
          el("CommandSeparator", {}, []),
          el("CommandItem", {}, "Settings"),
        ]),
      ]),
    ], "w-full"),
  ]);

const layout = () =>
  section("Layout", "Layout", "Flexbox and grid, followed by an app-shell sidebar layout.", [
    demo("Flexbox", [
      el("Flexbox", { direction: "row", justify: "between", align: "center", wrap: "nowrap", gap: 4, className: "w-full rounded-md bg-muted p-3" }, [
        text("Left"), text("Center"), text("Right"),
      ]),
    ], "w-full"),
    demo("Grid", [
      el("Grid", { columns: "3", autoRows: "none", justify: "start", align: "start", templateRows: "none", gap: 4, className: "w-full" }, [
        ...["A", "B", "C", "D", "E", "F"].map((l) => div("rounded-md bg-muted p-4 text-center", [text(l)])),
      ]),
    ], "w-full"),
  ]);

const sidebarLayout = () =>
  div("flex flex-col gap-6", [
    div("flex flex-col gap-2", [h2("Sidebar layout"), p("An app shell built from the sidebar primitives (shown non-collapsible so it stays inside this section).")], "Sidebar header"),
    div("relative h-[440px] overflow-hidden rounded-lg border transform-gpu", [
      el("SidebarProvider", { className: "min-h-0 h-full" }, [
        el("Sidebar", { collapsible: "none", className: "border-r" }, [
          el("SidebarHeader", {}, [
            el("SidebarTrigger", {}, []),
            el("SidebarInput", { placeholder: "Search…" }, []),
          ]),
          el("SidebarContent", {}, [
            el("SidebarGroup", {}, [
              el("SidebarGroupLabel", {}, "Application"),
              el("SidebarGroupAction", {}, [icon("Plus")]),
              el("SidebarGroupContent", {}, [
                el("SidebarMenu", {}, [
                  el("SidebarMenuItem", {}, [
                    el("SidebarMenuButton", { isActive: true }, "Dashboard"),
                    el("SidebarMenuAction", {}, [icon("MoreHorizontal")]),
                    el("SidebarMenuBadge", {}, "12"),
                    el("SidebarMenuSub", {}, [
                      el("SidebarMenuSubItem", {}, [el("SidebarMenuSubButton", {}, "Overview")]),
                    ]),
                  ]),
                  el("SidebarMenuItem", {}, [el("SidebarMenuButton", {}, "Projects")]),
                  el("SidebarMenuItem", {}, [el("SidebarMenuSkeleton", { showIcon: true }, [])]),
                ]),
              ]),
            ]),
            el("SidebarSeparator", {}, []),
          ]),
          el("SidebarFooter", {}, [
            el("SidebarGroup", {}, [el("SidebarGroupContent", {}, [el("SidebarMenu", {}, [el("SidebarMenuItem", {}, [el("SidebarMenuButton", {}, "Account")])])])]),
          ]),
          el("SidebarRail", {}, []),
        ]),
        el("SidebarInset", {}, [
          el("SidebarTrigger", {}, []),
          div("flex items-center gap-2 border-b p-3", [text("Main content area")]),
          div("p-6", [p("Place the rest of your app here.")]),
        ]),
      ]),
    ], "Sidebar demo"),
  ], "Sidebar layout");

const charts = () =>
  section("Charts", "Charts", "Ready-made Recharts demos.", [
    el("Card", {}, [el("CardHeader", {}, [el("CardTitle", {}, "Area chart")]), el("CardContent", {}, [el("AreaChartDemo", {}, [])])]),
    el("Card", {}, [el("CardHeader", {}, [el("CardTitle", {}, "Bar chart")]), el("CardContent", {}, [el("BarChartDemo", {}, [])])]),
    el("Card", {}, [el("CardHeader", {}, [el("CardTitle", {}, "Line chart")]), el("CardContent", {}, [el("LineChartDemo", {}, [])])]),
    el("Card", {}, [el("CardHeader", {}, [el("CardTitle", {}, "Pie chart")]), el("CardContent", {}, [el("PieChartDemo", {}, [])])]),
  ]);

const footer = () =>
  div("flex flex-col items-center gap-2 border-t pt-8 text-center", [
    p("Built with UI Builder. Edit this page freely.", "text-sm text-muted-foreground"),
    div("flex gap-4 text-sm", [
      el("a", { href: "/docs", className: "underline" }, "Documentation"),
      el("a", { href: "https://github.com/olliethedev/ui-builder", className: "underline" }, "GitHub"),
    ], "Footer links"),
  ], "Footer");

/** Builds a fresh copy of the sample page (new object tree each call). */
export function buildSamplePage(): ComponentLayer[] {
  counter = 0;
  return [
    {
      id: "1",
      type: "div",
      name: "Page 1",
      props: {
        className: "flex flex-col gap-20 bg-background px-6 py-10 mx-auto w-full max-w-6xl",
        style: { ...SAMPLE_PAGE_THEME },
      },
      children: [
        hero(),
        buttonsAndBadges(),
        typography(),
        navigation(),
        forms(),
        dataDisplay(),
        overlays(),
        layout(),
        sidebarLayout(),
        charts(),
        footer(),
      ],
    },
  ];
}
