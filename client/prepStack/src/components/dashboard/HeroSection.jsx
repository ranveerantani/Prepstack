function HeroSection({ user, children }) {
  const hour = new Date().getHours();
  let greeting = "Good evening";

  if (hour < 12) greeting = "Good morning";
  else if (hour < 18) greeting = "Good afternoon";

  return (
    <section className="grid grid-cols-12 gap-6 items-center w-full fade-in">
      <div className="col-span-12 xl:col-span-4">
        <p className="text-[#a8a298] text-[15px] font-medium">{greeting},</p>
        <h1
          className="text-3xl xl:text-4xl font-bold mt-1 tracking-tight text-[#f5f2ec]"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {user?.name || "Welcome back"}
        </h1>
        <p className="text-[#888278] text-[14.5px] mt-2 leading-relaxed">
          Ready for your next mock interview session?
        </p>
      </div>

      <div className="col-span-12 xl:col-span-8 w-full flex justify-end">
        {children}
      </div>
    </section>
  );
}

export default HeroSection;
