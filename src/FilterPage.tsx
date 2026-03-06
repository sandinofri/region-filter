import {
  type LoaderFunctionArgs,
  useLoaderData,
  useSearchParams,
} from "react-router-dom";

type Province = { id: number; name: string };
type Regency = { id: number; name: string; province_id: number };
type District = { id: number; name: string; regency_id: number };

//loader
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/indonesia_regions.json`,
  );
  const data = await response.json();

  return {
    provinces: data.provinces,
    regencies: data.regencies,
    districts: data.districts,
    selectedProvince: url.searchParams.get("province"),
    selectedRegency: url.searchParams.get("regency"),
    selectedDistrict: url.searchParams.get("district"),
  };
}

//component
const FilterPage = () => {
  const {
    provinces,
    regencies,
    districts,
    selectedProvince,
    selectedRegency,
    selectedDistrict,
  } = useLoaderData() as {
    provinces: Province[];
    regencies: Regency[];
    districts: District[];
    selectedProvince: string | null;
    selectedRegency: string | null;
    selectedDistrict: string | null;
  };

  const [searchParams, setSearchParams] = useSearchParams();

  const provinceId = Number(selectedProvince);
  const regencyId = Number(selectedRegency);
  const districtId = Number(selectedDistrict);

  const province = provinces.find((p) => p.id === provinceId);
  const filteredRegencies = regencies.filter(
    (r) => r.province_id === provinceId,
  );
  const regency = filteredRegencies.find((r) => r.id === regencyId);
  const filteredDistricts = districts.filter((d) => d.regency_id === regencyId);
  const district = filteredDistricts.find((d) => d.id === districtId);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);

    value ? params.set(key, value) : params.delete(key);

    if (key === "province") {
      params.delete("regency");
      params.delete("district");
    }

    if (key === "regency") {
      params.delete("district");
    }

    setSearchParams(params);
  };

  const resetFilters = () => setSearchParams({});

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-80 p-6 border-r border-slate-400">
        <h2 className="text-lg font-semibold mb-6">Filter Wilayah</h2>

        <div className="mb-4">
          <label className="block text-sm text-slate-500 mb-2">Provinsi</label>
          <select
            name="province"
            value={selectedProvince ?? ""}
            onChange={(e) => updateParam("province", e.target.value)}
            className="w-full border rounded-xl px-3 py-2"
          >
            <option value="">Pilih Provinsi</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-slate-500 mb-2">
            Kota/Kabupaten
          </label>
          <select
            name="regency"
            value={selectedRegency ?? ""}
            onChange={(e) => updateParam("regency", e.target.value)}
            disabled={!province}
            className="w-full border rounded-xl px-3 py-2 disabled:bg-gray-100"
          >
            <option value="">Pilih Kota/Kabupaten</option>
            {filteredRegencies.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-sm text-slate-500 mb-2">Kecamatan</label>
          <select
            name="district"
            value={selectedDistrict ?? ""}
            onChange={(e) => updateParam("district", e.target.value)}
            disabled={!regency}
            className="w-full border rounded-xl px-3 py-2 disabled:bg-gray-100"
          >
            <option value="">Pilih Kecamatan</option>
            {filteredDistricts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={resetFilters}
          className="w-full border border-blue-500 text-blue-500 rounded-xl px-4 py-2 hover:bg-blue-50"
        >
          Reset
        </button>
      </aside>

      <div className="flex-1">
        <div className="breadcrumb text-sm text-gray-500 px-10 py-5 bg-white">
          Indonesia
          {province && (
            <>
              {" "}
              &gt;{" "}
              <span className={!regency ? "text-blue-500" : "text-gray-500"}>
                {province.name}
              </span>
            </>
          )}
          {regency && (
            <>
              {" "}
              &gt;{" "}
              <span className={!district ? "text-blue-500" : "text-gray-500"}>
                {regency.name}
              </span>
            </>
          )}
          {district && (
            <>
              {" "}
              &gt; <span className="text-blue-500">{district.name}</span>{" "}
            </>
          )}
        </div>

        <main className="text-center">
          {province && (
            <div className="mt-20">
              <p className="text-xs tracking-widest text-blue-500">PROVINSI</p>
              <h1 className="text-5xl font-bold mb-6">{province.name}</h1>
            </div>
          )}

          {regency && (
            <div className="mt-20">
              <p className="text-xs tracking-widest text-blue-400">
                KOTA / KABUPATEN
              </p>
              <h2 className="text-4xl font-semibold mb-6">{regency.name}</h2>
            </div>
          )}

          {district && (
            <div className="mt-20">
              <p className="text-xs tracking-widest text-blue-400">KECAMATAN</p>
              <h3 className="text-3xl font-semibold">{district.name}</h3>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default FilterPage;
