"use client";

import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Cloud,
  Download,
  Heart,
  ImagePlus,
  LayoutGrid,
  MoreHorizontal,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { withBasePath } from "@/lib/paths";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState, useSyncExternalStore } from "react";

type Role = "admin" | "user";
type GalleryItem = {
  id: string;
  title: string;
  description: string;
  story: string;
  category: string;
  image: string;
  createdAt: number;
};

const STORE_KEY = "dreamy-gallery.items.v1";
const FAVORITES_KEY = "dreamy-gallery.favorites.v1";

const starterArtwork: Omit<GalleryItem, "id" | "createdAt">[] = [
  { title: "The Lantern Garden", description: "A little moonlit stroll through a garden that never sleeps.", story: "မိုးသက်လေပြေတစ်ညမှာ ဂျယ်ရီလေးက လမ်းပျောက်နေတဲ့ ပိုးစုန်းကြူးတစ်ကောင်ကို တွေ့လိုက်တယ်။ တွမ်လေးက မီးအိမ်တွေကို တစ်လုံးပြီးတစ်လုံး ထွန်းပေးရင်း သူတို့နှစ်ယောက် ပန်းခြံရဲ့ လျှို့ဝှက်လမ်းကလေးကို လိုက်ရှာကြတယ်။ နောက်ဆုံး မီးရောင်တွေက ကောင်းကင်ပေါ်က ကြယ်တွေလို ပန်းပွင့်တွေပေါ်မှာ လင်းလက်သွားပြီး ပိုးစုန်းကြူးလေး အိမ်ပြန်လမ်းကို တွေ့သွားခဲ့တယ်။", category: "Night garden", image: "/images/photo_2026-11-27_23-13-05.jpg" },
  { title: "A Seaside Daydream", description: "Warm sunset, soft waves, and nowhere else to be.", story: "ပင်လယ်ကမ်းစပ်မှာ သဲရဲတိုက်ဆောက်ဖို့ တွမ်နဲ့ဂျယ်ရီ သဘောတူခဲ့ကြပေမယ့် ဘယ်သူ့ရဲတိုက်က ပိုမြင့်မလဲဆိုတာနဲ့ ပြိုင်နေကြပြန်တယ်။ လှိုင်းလေးတစ်လှိုင်းက နှစ်ယောက်လုံးရဲ့ ရဲတိုက်ကို တိတ်တိတ်လေး လာဖျက်သွားတဲ့အခါ သူတို့က ပြိုင်မနေတော့ဘဲ အတူတူ ပိုကြီးတဲ့ ရဲတိုက်တစ်ခု ဆောက်လိုက်ကြတယ်။ နေဝင်ချိန်မှာတော့ ရဲတိုက်ရဲ့ ပြတင်းပေါက်ထဲကို နောက်ဆုံးနေရောင်ခြည်က ရွှေရောင်လေး ထည့်ပေးသွားခဲ့တယ်။", category: "Seaside", image: "/images/photo_2026-11-27_23-13-27.jpg" },
  { title: "The Secret Bookshop", description: "A quiet corner filled with stories and golden light.", story: "စာအုပ်ဆိုင်ဟောင်းလေးထဲမှာ စာမျက်နှာလွတ်တွေပါတဲ့ စာအုပ်တစ်အုပ်ကို ဂျယ်ရီတွေ့ခဲ့တယ်။ တွမ်က ရုပ်ပုံလေးတွေ ဆွဲပေးပြီး ဂျယ်ရီက သူတို့ရဲ့ နေ့စဉ်စွန့်စားခန်းတွေကို စာလုံးလေးတွေနဲ့ ဖြည့်လိုက်တယ်။ ဆိုင်ရှင်ကြောင်အိုကြီးက စာအုပ်ကို ဖတ်ပြီး ပြုံးလိုက်တဲ့အခါ စာအုပ်ဆိုင်တစ်ဆိုင်လုံး ရွှေရောင်အလင်းနဲ့ နွေးထွေးသွားခဲ့တယ်။", category: "Little moments", image: "/images/photo_2026-11-27_23-13-03.jpg" },
  { title: "Stardust Wishes", description: "Make a wish and watch it float up to the stars.", story: "ကြယ်ကြွေတဲ့ညမှာ ဂျယ်ရီက သူ့ဆန္ဒကို ရေးထားတဲ့ စာရွက်လေးကို လေထဲ လွှတ်ပေးလိုက်တယ်။ စာရွက်က မတက်ဘဲ ချုံပုတ်ထဲမှာ ကပ်နေတော့ တွမ်က ကြယ်မှုန်လေးတွေပါတဲ့ စွန်တစ်စင်း လုပ်ပေးခဲ့တယ်။ စွန်လေး ကောင်းကင်ပေါ်ရောက်သွားချိန်မှာ သူတို့ရဲ့ဆန္ဒက ကိုယ်တိုင်အနိုင်ယူဖို့မဟုတ်ဘဲ အမြဲတမ်းသူငယ်ချင်းဖြစ်နေဖို့ဆိုတာ နှစ်ယောက်လုံး သိသွားကြတယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-29.jpg" },
  { title: "Cherry Blossom Tea", description: "Spring has a way of making everything feel possible.", story: "ချယ်ရီပန်းတွေ ပွင့်တဲ့နေ့မှာ တွမ်က လက်ဖက်ရည်ပွဲကို ဂျယ်ရီအတွက် စီစဉ်ထားတယ်။ လေပြင်းတစ်ချက်ကြောင့် ပန်းဖတ်တွေ ခွက်ထဲ ကျသွားပေမယ့် ဂျယ်ရီက အဲဒါတွေကို ဖယ်မပစ်ဘဲ ပန်းရနံ့လက်ဖက်ရည်လို့ နာမည်ပေးလိုက်တယ်။ နှစ်ယောက် အတူတူ တစ်ငုံစီသောက်ရင်း နွေဦးရဲ့ အလှဆုံးအရသာက မိတ်ဆွေတစ်ယောက်နဲ့ မျှဝေခြင်းပဲလို့ သဘောပေါက်ခဲ့ကြတယ်။", category: "Night garden", image: "/images/photo_2026-11-27_23-13-08.jpg" },
  { title: "The Blue Lagoon", description: "A secret hideaway where the water glows like glass.", story: "တောင်ကြားက ရေကန်ပြာလေးကို ရောက်တဲ့အခါ ရေအောက်က ငါးလေးတွေဟာ လမ်းပြမီးလို တဖျပ်ဖျပ် လင်းနေကြတယ်။ ဂျယ်ရီက ရေထဲကျသွားတဲ့ ကြယ်ပုံခလုတ်လေးကို လိုက်ရှာပြီး တွမ်က ကျောက်တုံးတွေကို လှန်ကူပေးခဲ့တယ်။ ခလုတ်ကို ပြန်ပေးလိုက်တော့ ငါးလေးတွေက အပြာရောင်အလင်းစက်ဝိုင်းကြီးနဲ့ သူတို့နှစ်ယောက်ကို ကျေးဇူးတင်နှုတ်ဆက်ခဲ့ကြတယ်။", category: "Seaside", image: "/images/photo_2026-11-27_23-13-10.jpg" },
  { title: "The Flower Path", description: "Follow the flowers and see where the afternoon goes.", story: "လမ်းကွေ့တိုင်းမှာ ပန်းတစ်ပွင့်စီ လက်ဆောင်ထားခဲ့တဲ့ လျှို့ဝှက်သူတစ်ယောက်ကို တွမ်နဲ့ဂျယ်ရီ လိုက်ရှာကြတယ်။ တစ်ပွင့်က နွေးထွေးမှု၊ တစ်ပွင့်က သတ္တိ၊ နောက်တစ်ပွင့်က ခွင့်လွှတ်ခြင်းကို ကိုယ်စားပြုနေခဲ့တယ်။ လမ်းဆုံးမှာတော့ ပန်းတွေကို စိုက်ပေးထားတာက သူတို့မနေ့က ကယ်ခဲ့တဲ့ လိပ်ပြာလေးဖြစ်ပြီး၊ အဲဒီပန်းလမ်းက သူငယ်ချင်းသစ်ဆီကို ခေါ်သွားတဲ့လမ်း ဖြစ်နေခဲ့တယ်။", category: "Night garden", image: "/images/photo_2026-11-27_23-13-13.jpg" },
  { title: "Rainy Day Café", description: "Rain tapping the windows, something sweet on the table.", story: "မိုးသည်းလို့ ကော်ဖီဆိုင်ထဲမှာ ပိတ်မိနေတဲ့နေ့မှာ တွမ်က ဂျယ်ရီအတွက် ကိုကိုးပူပူတစ်ခွက် မှာပေးတယ်။ ဆိုင်က မုန့်လုံးတစ်လုံးက စားပွဲအောက်ကို လှိမ့်သွားတော့ သူတို့နှစ်ယောက် လိုက်ဖမ်းရင်း တိတ်တိတ်လေး ရယ်မောနေကြတယ်။ မိုးတိတ်တဲ့အခါ ပြတင်းပေါက်ပေါ်က ရေစက်တွေကြားမှာ သက်တံလေးတစ်စင်း ပေါ်လာပြီး နေ့လယ်ခင်းကို ပိုချိုမြိန်စေခဲ့တယ်။", category: "Little moments", image: "/images/photo_2026-11-27_23-13-15.jpg" },
  { title: "Midnight River", description: "A quiet river carrying little wishes beneath the stars.", story: "သန်းခေါင်ယံမြစ်ကမ်းမှာ စက္ကူလှေသေးသေးလေးတွေကို ဂျယ်ရီက ရေထဲ မျှောချခဲ့တယ်။ တွမ်က လှေတစ်စင်းစီမှာ လမင်းပုံလေးတွေ ဆွဲပေးပြီး ရေစီးကြောင်းမှန်အောင် သစ်ကိုင်းနဲ့ လမ်းပြခဲ့တယ်။ လှေတွေက မြစ်ကွေ့အနောက်ကို ပျောက်သွားပေမယ့် မနက်မိုးလင်းတော့ ကမ်းစပ်မှာ ကြယ်ပွင့်ပုံ ကျောက်စရစ်လေးတွေ ပြန်ရောက်နေခဲ့တယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-18.jpg" },
  { title: "A Walk in the Rain", description: "Every raindrop makes the city sparkle a little brighter.", story: "ထီးတစ်ချောင်းတည်းရှိတဲ့ မိုးညမှာ တွမ်က ထီးကို သူ့ဘက်ပဲ စောင်းကိုင်ထားမိတယ်။ ဂျယ်ရီ စိုနေတာသိတော့ ထီးကို အလယ်တည့်တည့် ပြန်ရွှေ့ပြီး သူ့ပခုံးလည်း မိုးရေစိုခံလိုက်တယ်။ လမ်းမီးရောင်တွေ ရေပြင်ပေါ်မှာ လင်းလာချိန်မှာ သူတို့နှစ်ယောက် တိတ်တိတ်လေး လျှောက်သွားကြပြီး အိမ်ပြန်လမ်းက မိုးကြောင့် ပိုလှနေခဲ့တယ်။", category: "Little moments", image: "/images/photo_2026-11-27_23-13-20.jpg" },
  { title: "Cloudberry Cottage", description: "Somewhere between the clouds, a cozy little home.", story: "တိမ်ပေါ်က အိမ်ကလေးမှာ တံခါးမရှိဘဲ ပြတင်းပေါက်ကနေ ဝင်ရတယ်။ အိမ်ရှင်ကြွက်ပေါက်စလေးက လေတိုက်တိုင်း အိမ်ရွေ့သွားလို့ အိပ်မပျော်ဖြစ်နေရာ တွမ်က ကြိုးနဲ့တိမ်ကို ချည်ပြီး ဂျယ်ရီက လေအားလျော့စေမယ့် ပန်းပွင့်တွေ စိုက်ပေးခဲ့တယ်။ ညရောက်တော့ အိမ်ကလေး တည်ငြိမ်သွားပြီး သုံးယောက်သား တိမ်ခေါင်းအုံးပေါ်မှာ အိပ်မက်ချိုချို မက်ကြတယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-23.jpg" },
  { title: "Sleepy Moonbeam", description: "The gentlest goodnight, wrapped in a silver moonbeam.", story: "လမင်းက မိုးတိမ်နောက်မှာ ပုန်းနေပြီး ကလေးကြယ်လေးတွေ အိပ်ချင်နေကြတယ်။ တွမ်က ညအိပ်တေးကို တိုးတိုးလေး ညည်းပေးပြီး ဂျယ်ရီက ကြယ်လေးတိုင်းကို ပန်းနုရောင်စောင် ပါးပါးလေး ခြုံပေးလိုက်တယ်။ နောက်ဆုံး ကြယ်လေး အိပ်ပျော်သွားတဲ့အခါ လမင်းက ကျေးဇူးတင်တဲ့အနေနဲ့ သူတို့အပေါ် ငွေရောင်အလင်းတန်းတစ်စင်း ချထားပေးခဲ့တယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-25.jpg" },
  { title: "Golden Hour", description: "A sunset worth taking the long way home for.", story: "အိမ်ပြန်ချိန်ရောက်နေပြီဖြစ်ပေမယ့် ပင်လယ်ကမ်းစပ်က နေဝင်ချိန်ကို ကြည့်ဖို့ ဂျယ်ရီက လမ်းရှည်ကို ရွေးခဲ့တယ်။ တွမ်လည်း မညည်းဘဲ သူ့ဘေးမှာ ထိုင်ပြီး နေရောင်က လှိုင်းလေးတွေပေါ်မှာ ရွှေလို ပြန့်ကျဲသွားတာကို ငေးကြည့်နေခဲ့တယ်။ နေဝင်ပြီးနောက် သူတို့စကားမပြောဘဲ အတူထိုင်နေခဲ့တဲ့ အချိန်လေးက အဲဒီနေ့ရဲ့ အလှဆုံးအမှတ်တရ ဖြစ်သွားတယ်။", category: "Seaside", image: "/images/photo_2026-11-27_23-12-57.jpg" },
  { title: "The Wishing Well", description: "A tiny wish can make the biggest kind of magic.", story: "ဟောင်းနွမ်းနေတဲ့ ရေတွင်းထဲမှာ ဒင်္ဂါးပြားမရှိဘဲ ကြွေကျနေတဲ့ သစ်ရွက်တွေချည်းပဲ တွေ့ရတယ်။ တွမ်နဲ့ဂျယ်ရီက ဆန္ဒတစ်ခုစီတိုးတိုးပြောပြီး အစားထိုးဖို့ ပန်းစေ့လေးတွေ ချပေးခဲ့ကြတယ်။ ရက်အနည်းငယ်အကြာမှာ ရေတွင်းပတ်လည် ပန်းရောင်ပန်းတွေ ပွင့်လာပြီး သူတို့ဆန္ဒထက် ပိုလှတဲ့ လက်ဆောင်—လူတိုင်းအတွက် ပျော်ရွှင်စရာနေရာလေး—ဖြစ်လာခဲ့တယ်။", category: "Night garden", image: "/images/photo_2026-11-27_23-12-46.jpg" },
  { title: "Moonlit Carousel", description: "One more ride before the stars say goodnight.", story: "တိတ်ဆိတ်နေတဲ့ ပန်းခြံထဲက မြင်းဝိုင်းဟောင်းလေးဟာ လပြည့်ညမှသာ လည်တတ်တယ်။ ဂျယ်ရီက မြင်းဖြူလေးပေါ်တက်ပြီး တွမ်က ဂီတသေတ္တာကို ဖွင့်လိုက်တာနဲ့ မီးလုံးတွေ ကြယ်တွေလို လင်းလာခဲ့တယ်။ တစ်ပတ်လည်တိုင်း သူတို့ကို ငယ်ဘဝရဲ့ ပျော်စရာအမှတ်တရတစ်ခုဆီ ခေါ်သွားပြီး မိုးသောက်ခါနီးမှာ နောက်တစ်ကြိမ် ပြန်လာဖို့ ကတိပေးခဲ့ကြတယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-32.jpg" },
  { title: "The Starlight Market", description: "A little night market tucked between the stars.", story: "ကြယ်ရောင်ဈေးတန်းမှာ ရောင်းတဲ့အရာတွေက ပစ္စည်းမဟုတ်ဘဲ အမှတ်တရတွေ ဖြစ်တယ်။ ဂျယ်ရီက ရယ်သံလေးတစ်ခု ဝယ်ပြီး တွမ်က သူတို့ပထမဆုံးအကြိမ် အတူကစားခဲ့တဲ့နေ့ကို ရွေးလိုက်တယ်။ အိမ်ပြန်တဲ့အခါ အိတ်ထဲမှာ ဘာမှမပါလာပေမယ့် နှစ်ယောက်လုံးရဲ့စိတ်ထဲမှာ အလင်းလေးတစ်စင်းစီ တောက်ပနေခဲ့တယ်။", category: "Little moments", image: "/images/photo_2026-11-27_23-13-34.jpg" },
  { title: "A Bridge to Somewhere", description: "Cross the old stone bridge and find a little wonder.", story: "ကျောက်တံတားဟောင်းရဲ့ အလယ်မှာ တွမ်နဲ့ဂျယ်ရီ ရပ်နေတုန်း မြူခိုးနောက်ကနေ မရင်းနှီးသေးတဲ့ ရွာလေးတစ်ရွာ ပေါ်လာတယ်။ တံတားကို ဖြတ်ဖို့ ကြောက်နေတဲ့ ငှက်ကလေးတစ်ကောင်ကို သူတို့ အလှည့်ကျ အားပေးခေါ်ဆောင်ခဲ့ကြတယ်။ တစ်ဖက်ကမ်းရောက်တော့ ရွာသားတွေက ကြိုဆိုပွဲလုပ်ပေးပြီး ထိုနေ့မှစကာ တံတားဟာ သူငယ်ချင်းအသစ်တွေဆုံတဲ့ နေရာဖြစ်သွားတယ်။", category: "Night garden", image: "/images/photo_2026-11-27_23-13-37.jpg" },
  { title: "Cloud Nine", description: "A soft place to land after a long, lovely day.", story: "တစ်နေ့လုံး ပြေးလွှားဆော့ကစားပြီးနောက် တွမ်နဲ့ဂျယ်ရီက ပျော့ပျောင်းတဲ့ တိမ်ပေါ်မှာ ခဏနားဖို့ တက်သွားကြတယ်။ တိမ်က သူတို့ပင်ပန်းမှုကို သိသလို ဖြည်းဖြည်းလေး လွှဲပေးပြီး နေဝင်ရောင်ကို ခြုံစောင်လို ဖြန့်ခင်းပေးခဲ့တယ်။ စကားတစ်ခွန်းမှ မပြောဘဲ ဘေးချင်းကပ်ထိုင်နေရတာကပဲ တစ်နေ့တာအတွက် အကောင်းဆုံးအနားယူခြင်း ဖြစ်ခဲ့တယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-39.jpg" },
  { title: "The Floating Garden", description: "A whole tiny world, drifting gently above the clouds.", story: "တိမ်ပေါ်မှာမျောနေတဲ့ ဥယျာဉ်လေးရဲ့ အလယ်မှာ ရေအိုးတစ်လုံး ခြောက်နေခဲ့တယ်။ ဂျယ်ရီက မိုးစက်တွေ စုဖို့ သစ်ရွက်ခွက်လေးတွေ ချထားပြီး တွမ်က တိမ်ကို ဥယျာဉ်ဆီ ဖြည်းဖြည်းချင်း တွန်းပို့ခဲ့တယ်။ မနက်ရောက်တော့ ပန်းတွေ ပြန်လန်းဆန်းလာပြီး ဥယျာဉ်တစ်ခုလုံးက သူတို့အတွက် သက်တံရောင်လမ်းတစ်လမ်း ဖွင့်ပေးခဲ့တယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-41.jpg" },
  { title: "Petal-Topped House", description: "A little home with a garden full of happy surprises.", story: "အိမ်ခေါင်မိုးပေါ်က ပန်းတွေကို ဘယ်သူစိုက်ထားမှန်း မသိလို့ ဂျယ်ရီက ညတိုင်း စောင့်ကြည့်နေခဲ့တယ်။ တစ်ညမှာတော့ တွမ်က ပန်းစေ့လေးတွေကို တိတ်တိတ်လာချထားတာ တွေ့လိုက်ရပြီး၊ ပန်းတွေက အိမ်ကို ပိုလှစေမယ်ထင်လို့ လုပ်ပေးတာဖြစ်ကြောင်း သိသွားတယ်။ နောက်တစ်နေ့မှာ ဂျယ်ရီက တွမ်အတွက် ပန်းပွင့်တစ်ပွင့်ကို ပြတင်းပေါက်နားမှာ ချန်ထားခဲ့ပြီး သူတို့နှစ်ယောက် ပြုံးပြုံးလေး ကြည့်နေကြတယ်။", category: "Night garden", image: "/images/photo_2026-11-27_23-13-44.jpg" },
  { title: "The Moon's Hideaway", description: "A faraway place to dream a little bigger.", story: "လမင်းရဲ့ တောင်စွန်းလေးမှာ ကမ္ဘာပေါ်က ဘယ်သူမှ မမြင်ဖူးတဲ့ အပန်းဖြေခိုလှုံရာလေး ရှိတယ်။ အဲဒီကိုရောက်ဖို့ ကြယ်ငါးပွင့်ဆက်ထားတဲ့ လှေကားကို တက်ရင်း တွမ်နဲ့ဂျယ်ရီက ကိုယ်စီရဲ့ အကြီးမားဆုံးအိပ်မက်တွေကို ပြောပြခဲ့ကြတယ်။ လမင်းက သူတို့အိပ်မက်တွေကို ကြားပြီး တစ်ခုချင်းစီကို လမ်းပြမယ့် ကြယ်အသစ်လေးတွေအဖြစ် ကောင်းကင်မှာ ထွန်းညှိပေးခဲ့တယ်။", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-46.jpg" },
];

const categories = ["All stories", "Night garden", "Seaside", "Dreamscapes", "Little moments"];
const cardMotion = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

function subscribeHydration(onChange: () => void) {
  window.addEventListener("pageshow", onChange);
  return () => window.removeEventListener("pageshow", onChange);
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function starterItems(): GalleryItem[] {
  const now = Date.now();
  return starterArtwork.map((item, index) => ({ ...item, id: `art-${index + 1}`, createdAt: now - index * 1000 }));
}

function loadGalleryItems(): GalleryItem[] {
  const saved = safeRead<GalleryItem[] | null>(STORE_KEY, null);
  if (!saved) return starterItems();

  const defaultStories = new Map(starterItems().map((item) => [item.id, item.story]));
  return saved.map((item) => ({
    ...item,
    story: typeof item.story === "string" && item.story.trim()
      ? item.story
      : defaultStories.get(item.id) ?? "",
  }));
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function GalleryApp({ role }: { role: Role }) {
  const hydrated = useSyncExternalStore(subscribeHydration, getClientSnapshot, getServerSnapshot);
  const [items, setItems] = useState<GalleryItem[]>(() =>
    typeof window === "undefined" ? starterItems() : loadGalleryItems(),
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    typeof window === "undefined" ? [] : safeRead<string[]>(FAVORITES_KEY, []),
  );
  const [category, setCategory] = useState("All stories");
  const [activeTab, setActiveTab] = useState<"gallery" | "favorites">("gallery");
  const [query, setQuery] = useState("");
  const [sortNewest, setSortNewest] = useState(true);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [reading, setReading] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(withBasePath("/sw.js"), {
        scope: withBasePath("/"),
      }).catch(() => {
        setNotice("Offline mode couldn't be enabled. Your browser may block service workers.");
      });
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => category === "All stories" || item.category === category)
      .filter((item) => activeTab !== "favorites" || favorites.includes(item.id))
      .filter((item) => `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => sortNewest ? b.createdAt - a.createdAt : a.title.localeCompare(b.title));
  }, [activeTab, category, favorites, items, query, sortNewest]);

  function persistItems(next: GalleryItem[]) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      setItems(next);
      return true;
    } catch {
      setNotice("Couldn't save this artwork. Your browser storage may be full.");
      return false;
    }
  }

  function updateFavorites(next: string[]) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setFavorites(next);
    } catch {
      setNotice("Couldn't save favorites. Check your browser's available storage.");
    }
  }

  function toggleFavorite(id: string) {
    updateFavorites(favorites.includes(id) ? favorites.filter((itemId) => itemId !== id) : [...favorites, id]);
  }

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditing(item);
    setModalOpen(true);
  }

  function deleteItem(item: GalleryItem) {
    if (!window.confirm(`Remove “${item.title}” from your gallery?`)) return;
    if (persistItems(items.filter((entry) => entry.id !== item.id))) {
      updateFavorites(favorites.filter((id) => id !== item.id));
      setNotice("Artwork removed from your gallery.");
    }
  }

  if (!hydrated) return <main className="loading-screen"><span className="loader-heart"><Heart size={20} fill="currentColor" /></span></main>;

  return (
    <main className="app-shell">
      <div className="top-glow" aria-hidden="true" />
      <header className="topbar">
        <Link className="brand" href={role === "admin" ? "/admin" : "/"}>
          <span className="brand-mark"><Sparkles size={17} /></span>
          <span className="brand-name">dreamy<span>.</span></span>
          <span className="brand-divider" />
          <span className="brand-sub">{role === "admin" ? "admin studio" : "little gallery"}</span>
        </Link>
        <div className="topbar-right">
          <span className="local-badge"><span /> Saved on this device</span>
          <div className="role-menu-wrap">
            <button className="profile-button" onClick={() => setMobileMenu(!mobileMenu)} aria-expanded={mobileMenu} aria-label="Account options">
              <span className="avatar">{role === "admin" ? <ShieldCheck size={16} /> : "J"}</span>
              <span className="profile-copy"><strong>{role === "admin" ? "Gallery Admin" : "Just visiting"}</strong><small>{role === "admin" ? "Administrator" : "Guest account"}</small></span>
              <ChevronDown size={15} />
            </button>
            <AnimatePresence>
              {mobileMenu && <motion.div className="profile-dropdown" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}>
                {role === "admin" && <Link href="/" onClick={() => setMobileMenu(false)}><ArrowLeft size={15} /> View user gallery</Link>}
                {role === "user" && <span className="profile-hint">Browse and save favorites</span>}
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> A LITTLE ESCAPE, JUST FOR YOU</div>
          <h1>Collect moments.<br /><em>Keep the magic.</em></h1>
          <p>A tiny corner of the world for stories that make you smile.</p>
          <div className="hero-notes"><span><Sparkles size={14} /> {items.length} little stories</span><i /><span><Heart size={14} /> {favorites.length} saved favorites</span></div>
        </div>
        <div className="hero-feature">
          <Image src={withBasePath("/images/photo_2026-11-27_23-13-41.jpg")} alt="A magical floating garden among the clouds" fill priority sizes="(max-width: 700px) 100vw, 430px" />
          <div className="hero-image-overlay" />
          <span className="feature-star"><Star size={15} fill="currentColor" /></span>
          <div className="feature-label"><span>✦ &nbsp; A FAVORITE LITTLE WORLD</span><strong>Somewhere over the clouds</strong></div>
        </div>
        <Sparkles className="hero-sparkle sparkle-one" size={19} />
        <Sparkles className="hero-sparkle sparkle-two" size={13} />
      </section>

      <section className="collection-bar">
        <div className="collection-heading">
          <span className="collection-icon"><LayoutGrid size={18} /></span>
          <div><h2>The collection</h2><p>A hand-picked world of wonder</p></div>
        </div>
        {role === "admin" && <button className="primary-button add-button" onClick={openCreate}><Plus size={17} /> Add artwork</button>}
      </section>

      <section className="gallery-tools" aria-label="Gallery filters">
        <div className="gallery-tabs">
          <button className={activeTab === "gallery" ? "tab active" : "tab"} onClick={() => setActiveTab("gallery")}>All stories <span>{items.length}</span></button>
          <button className={activeTab === "favorites" ? "tab active" : "tab"} onClick={() => setActiveTab("favorites")}><Heart size={14} /> Favorites <span>{favorites.length}</span></button>
        </div>
        <div className="filter-actions">
          <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a little magic..." aria-label="Search artwork" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}</label>
          <button className="sort-button" onClick={() => setSortNewest(!sortNewest)}><ArrowDownWideNarrow size={15} /><span>{sortNewest ? "Recently added" : "A to Z"}</span><ChevronDown size={13} /></button>
        </div>
      </section>

      <nav className="category-list" aria-label="Filter by category">
        {categories.map((entry) => <button key={entry} onClick={() => setCategory(entry)} className={category === entry ? "category-chip selected" : "category-chip"}>{entry === "All stories" && <Sparkles size={13} />}{entry}</button>)}
      </nav>

      {filteredItems.length ? (
        <motion.section className="art-grid" layout>
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => <motion.article className="art-card" key={item.id} variants={cardMotion} initial="hidden" animate="show" exit={{ opacity: 0, scale: 0.94 }} layout transition={{ duration: 0.35, delay: Math.min(index * 0.035, 0.28) }}>
              <div className="art-image-wrap">
                <Image src={withBasePath(item.image)} alt={item.title} fill sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 25vw" className="art-image" unoptimized />
                <span className="art-category">{item.category}</span>
                <button className={favorites.includes(item.id) ? "favorite-button is-favorite" : "favorite-button"} aria-label={favorites.includes(item.id) ? "Remove from favorites" : "Add to favorites"} onClick={() => toggleFavorite(item.id)}><Heart size={16} fill={favorites.includes(item.id) ? "currentColor" : "none"} /></button>
                <a className="download-button" href={withBasePath(item.image)} download={`${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`} aria-label={`Download ${item.title}`} title="Download photo"><Download size={15} /></a>
                {role === "admin" && <div className="card-admin-actions"><button onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}><MoreHorizontal size={17} /></button><button onClick={() => deleteItem(item)} aria-label={`Delete ${item.title}`}><Trash2 size={15} /></button></div>}
              </div>
              <div className="art-caption"><div><h3>{item.title}</h3><p>{item.description}</p></div><button className="caption-arrow" onClick={() => setReading(item)} aria-label={`Read the story: ${item.title}`}><ArrowRight size={16} /></button></div>
            </motion.article>)}
          </AnimatePresence>
        </motion.section>
      ) : (
        <motion.div className="empty-state" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <span className="empty-icon"><ImagePlus size={24} /></span>
          <h3>{activeTab === "favorites" ? "Your favorites are waiting" : "No little stories found"}</h3>
          <p>{activeTab === "favorites" ? "Tap the heart on any artwork to keep it close." : "Try another search or choose a different category."}</p>
          {role === "admin" && activeTab === "gallery" && <button className="text-button" onClick={openCreate}><Plus size={15} /> Add your first artwork</button>}
        </motion.div>
      )}

      <footer className="footer"><span>Made for little moments of wonder <span className="footer-heart">♥</span></span><span><Cloud size={14} /> Works offline, saves on this device</span></footer>

      <AnimatePresence>
        {modalOpen && <ArtworkModal item={editing} onClose={() => setModalOpen(false)} onSave={(item) => {
          const next = editing ? items.map((entry) => entry.id === editing.id ? item : entry) : [{ ...item, id: `art-${crypto.randomUUID()}` }, ...items];
          if (persistItems(next)) {
            setModalOpen(false);
            setNotice(editing ? "Artwork details updated." : "A new little story was added.");
          }
        }} />}
      </AnimatePresence>

      <AnimatePresence>
        {reading && <StoryReader
          key={reading.id}
          item={reading}
          isFavorite={favorites.includes(reading.id)}
          onToggleFavorite={() => toggleFavorite(reading.id)}
          onClose={() => setReading(null)}
        />}
      </AnimatePresence>

      <AnimatePresence>
        {notice && <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><CircleHelp size={17} /> {notice} <button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></motion.div>}
      </AnimatePresence>
    </main>
  );
}

function ArtworkModal({ item, onClose, onSave }: { item: GalleryItem | null; onClose: () => void; onSave: (item: GalleryItem) => void }) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [story, setStory] = useState(item?.story ?? "");
  const [category, setCategory] = useState(item?.category ?? "Dreamscapes");
  const [image, setImage] = useState(item?.image ?? "");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to continue.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Choose an image smaller than 8 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      setImage(canvas.toDataURL("image/jpeg", 0.78));
      setFileName(file.name);
    } catch {
      setError("This image couldn't be opened. Try another file.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!story.trim()) {
      setError("ပုံပြင်လေးကို ရေးထည့်ပေးပါ။");
      return;
    }
    if (!image) {
      setError("Add a picture before saving.");
      return;
    }
    onSave({ id: item?.id ?? "", title: title.trim(), description: description.trim(), story: story.trim(), category, image, createdAt: item?.createdAt ?? Date.now() });
  }

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="art-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" initial={{ opacity: 0, y: 22, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.22 }}>
        <header className="modal-header"><div><span className="eyebrow"><span /> THE GALLERY COLLECTION</span><h2 id="modal-title">{item ? "A little edit" : "Add a little magic"}</h2></div><button className="close-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></header>
        <form onSubmit={submit}>
          <label className="field-label">Story title<input required maxLength={70} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give this little moment a name" /></label>
          <label className="field-label">A short description<textarea maxLength={180} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What makes this picture special?" rows={3} /></label>
          <label className="field-label">မြန်မာပုံပြင်လေး<textarea lang="my" required maxLength={3000} value={story} onChange={(event) => setStory(event.target.value)} placeholder="ဒီပုံလေးနဲ့လိုက်ဖက်မယ့် ထူးခြားတဲ့ပုံပြင်တစ်ပုဒ် ရေးပါ..." rows={6} /></label>
          <label className="field-label">Collection<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.slice(1).map((entry) => <option key={entry}>{entry}</option>)}</select></label>
          <label className={image ? "upload-zone has-image" : "upload-zone"}>
            {image ? <Image src={image} alt="Selected artwork preview" fill sizes="300px" unoptimized /> : <><span className="upload-icon"><Upload size={19} /></span><strong>{busy ? "Preparing your image..." : "Choose a picture"}</strong><small>JPG, PNG or WebP · up to 8 MB</small></>}
            {image && <span className="upload-change"><Upload size={14} /> Change picture</span>}
            <input type="file" accept="image/*" onChange={handleUpload} />
          </label>
          {fileName && <span className="selected-file">{fileName}</span>}
          {error && <p className="form-error">{error}</p>}
          <div className="modal-footer"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={busy}><Check size={16} /> {item ? "Save changes" : "Add to collection"}</button></div>
        </form>
      </motion.section>
    </motion.div>
  );
}

function StoryReader({
  item,
  isFavorite,
  onToggleFavorite,
  onClose,
}: {
  item: GalleryItem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [onClose]);

  return (
    <motion.div
      className="story-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.article
        className="story-reader"
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-title"
        initial={{ opacity: 0, y: 28, scale: 0.96, rotateX: 4 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, y: 18, scale: 0.97 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <button className="story-close" onClick={onClose} aria-label="Close story"><X size={19} /></button>
        <motion.div
          className="story-art"
          initial={{ opacity: 0, scale: 0.88, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image src={withBasePath(item.image)} alt={item.title} fill priority sizes="(max-width: 760px) 100vw, 48vw" unoptimized />
          <div className="story-art-shade" />
          <motion.span className="story-art-sparkle sparkle-a" animate={{ opacity: [0.45, 1, 0.45], scale: [0.85, 1.15, 0.85], rotate: [0, 15, 0] }} transition={{ duration: 3.5, repeat: Infinity }}><Sparkles size={20} /></motion.span>
          <motion.span className="story-art-sparkle sparkle-b" animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, delay: 0.8 }}><Star size={15} fill="currentColor" /></motion.span>
          <div className="story-art-caption"><span>{item.category}</span><p>ပုံရိပ်လေးထဲက ပုံပြင်တစ်ပုဒ်</p></div>
        </motion.div>
        <div className="story-copy">
          <motion.div className="story-eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}><span /> A LITTLE STORY FOR YOU</motion.div>
          <motion.h2
            id="story-title"
            initial={{ opacity: 0, y: 20, filter: "blur(10px)", letterSpacing: "0.12em" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", letterSpacing: "-0.035em" }}
            transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >{item.title}</motion.h2>
          <motion.p className="story-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, duration: 0.55 }}>{item.description}</motion.p>
          <motion.div className="story-divider" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.45, duration: 0.55 }}><Sparkles size={14} /></motion.div>
          <motion.p className="story-text" lang="my" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.65 }}>{item.story || "ဒီပုံပြင်လေးကို မကြာခင် ထည့်သွင်းပေးပါမယ်။"}</motion.p>
          <motion.div className="story-actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.68, duration: 0.45 }}>
            <button className={isFavorite ? "story-action favorite-active" : "story-action"} onClick={onToggleFavorite}><Heart size={17} fill={isFavorite ? "currentColor" : "none"} /> {isFavorite ? "အကြိုက်ဆုံးထဲ ထည့်ထားသည်" : "အကြိုက်ဆုံးထဲ ထည့်မယ်"}</button>
            <a className="story-action story-download" href={withBasePath(item.image)} download={`${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`}><Download size={17} /> ပုံကို ဒေါင်းလုဒ်လုပ်မယ်</a>
          </motion.div>
          <motion.div className="story-footnote" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}><span>✦</span> ပုံပြင်တိုင်းမှာ ကိုယ်ပိုင်မှော်တစ်ခုစီ ရှိတယ် <span>✦</span></motion.div>
        </div>
      </motion.article>
    </motion.div>
  );
}
