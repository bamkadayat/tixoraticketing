import Image from "next/image";

/* Decorative mountain photo behind the signup form (#283). The fade into navy is baked into each
   file, so the UI adds no CSS fade (R-DESIGN); each navy edge matches bg-primary, so no seam shows.
   Phones and tablets: navy at the top, fading into the photo behind the form. Desktop: a strip
   anchored to the right edge, navy on its left so the heading and text stay on solid navy.
   Hidden lazy images are never fetched, so each screen loads one file. Credits:
   public/home/cities/CREDITS.md. */
export function NewsletterPhoto() {
  return (
    <>
      <div className="absolute inset-0 -z-10 lg:hidden">
        <Image
          src="/home/newsletter-mobile.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-top"
        />
      </div>
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-[560px] lg:block xl:w-[680px]">
        <Image
          src="/home/newsletter.webp"
          alt=""
          fill
          sizes="(min-width: 80rem) 680px, 560px"
          className="object-cover object-left"
        />
      </div>
    </>
  );
}
