"use client";
export default function StatsCard({ icon, label, value }) {
  return (
    <div className="col-span-12 md:col-span-6 xl:col-span-3">
      <div className="box hover:shadow-md transition-shadow duration-200">
        <div className="box-body">
          <div className="flex space-x-3 rtl:space-x-reverse">
            <div className="flex items-center justify-center ecommerce-icon px-0">
              <span className="text-xl avatar w-10 h-10 rounded-full p-2.5 bg-primary/10 text-primary leading-none flex items-center justify-center">
                {typeof icon === "string" ? <i className={icon} /> : icon}
              </span>
            </div>
            <div className="flex flex-col justify-center">
              <div className="mb-1 text-sm text-gray-500 dark:text-white/70">{label}</div>
              <div className="text-gray-800 font-semibold text-xl leading-none dark:text-white">
                {typeof value === "number" ? value.toLocaleString("en-US") : (value ?? 0)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
