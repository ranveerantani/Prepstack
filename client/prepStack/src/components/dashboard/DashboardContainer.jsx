function DashboardContainer({ children }) {
  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-8 flex flex-col gap-8">
        {children}
      </div>
    </div>
  );
}

export default DashboardContainer;
