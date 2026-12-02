import bolenPisangKeju from "../assets/bolenPisangKeju.jpg";
import rotiBoy from "../assets/rotiBoy.png";
import rotiCokelat from "../assets/rotiCokelat.jpg";
import bakeryHero from "../assets/bakery-hero.png";
import bolenPertama from "../assets/bolen-pertama.png";

export const mockProducts = [
    {
        id: "prod-001",
        name: "Bolen Pisang",
        category: "Pastri & Bolen",
        description:
            "Bolen renyah, berlapis parutan keju, dan pisang lumer di dalam.",
        image_url: bolenPisangKeju,
        variants: [
            { id: "var-01", flavor: "Keju", pcs_per_box: 10, price: 30000 },
            { id: "var-02", flavor: "Keju", pcs_per_box: 6, price: 18000 },
            { id: "var-03", flavor: "Coklat", pcs_per_box: 10, price: 30000 },
            { id: "var-04", flavor: "Coklat", pcs_per_box: 6, price: 18000 },
            {
                id: "var-05",
                flavor: "Keju Coklat (Mix)",
                pcs_per_box: 10,
                price: 30000,
            },
            { id: "var-06", flavor: "Premium", pcs_per_box: 8, price: 35000 },
        ],
    },
    {
        id: "prod-002",
        name: "Roti Boy",
        description:
            "Roti lembut berlapis butter dengan isi mentega manis yang gurih.",
        image_url: rotiBoy,
        variants: [
            { id: "var-07", flavor: "Original", pcs_per_box: 5, price: 30000 },
        ],
    },
    {
        id: "prod-003",
        name: "Roti Cokelat",
        description:
            "Roti berlapis cokelat di luar dan di dalam.",
        image_url: rotiCokelat,
        variants: [
            {
                id: "var-08",
                flavor: "Double Choco",
                pcs_per_box: 5,
                price: 32000,
            },
        ],
    },
    {
        id: "prod-004",
        name: "Donat Rumahan",
        category: "Donat & Bolu",
        description:
            "Donat kentang empuk mengembang dengan pilihan taburan gula halus, meses cokelat, dan keju parut.",
        image_url: bakeryHero,
        variants: [
            {
                id: "var-09",
                flavor: "Gula Halus",
                pcs_per_box: 6,
                price: 24000,
            },
            {
                id: "var-10",
                flavor: "Cokelat Meses",
                pcs_per_box: 6,
                price: 27000,
            },
            {
                id: "var-11",
                flavor: "Mix Spesial",
                pcs_per_box: 12,
                price: 50000,
            },
        ],
    },
    {
        id: "prod-005",
        name: "Cake Bolu Panggang",
        category: "Donat & Bolu",
        description:
            "Bolu panggang lembut beraroma mentega, untuk temani momen kehangatan keluarga.",
        image_url: bolenPertama,
        variants: [
            {
                id: "var-12",
                flavor: "Original Mentega",
                pcs_per_box: 8,
                price: 38000,
            },
            {
                id: "var-13",
                flavor: "Marmer Cokelat",
                pcs_per_box: 8,
                price: 42000,
            },
            {
                id: "var-14",
                flavor: "Pandan Keju",
                pcs_per_box: 8,
                price: 45000,
            },
        ],
    },
];

export function getVariant(id) {
    return mockProducts
        .flatMap((product) => product.variants)
        .find((variant) => variant.id === id);
}

export function getAllVariantIds() {
    return mockProducts.flatMap((product) =>
        product.variants.map((variants) => variants.id),
    );
}

export function getDefaultVariantId(product) {
    return product?.variants[0]?.id;
}
