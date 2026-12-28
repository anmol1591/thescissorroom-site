import Image from "next/image";

export function SiteLogo() {
  return (
    <>
      <Image
        className="site-logo site-logo-light"
        src="/logo-light.png"
        alt="The Scissor Room"
        width={340}
        height={244}
        priority
      />
      <Image
        className="site-logo site-logo-dark"
        src="/logo-dark.png"
        alt=""
        width={340}
        height={244}
        priority
      />
    </>
  );
}
