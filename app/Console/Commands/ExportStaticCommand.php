<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;

class ExportStaticCommand extends Command
{
    private const ASSET_ORIGIN = 'https://static.matra.invalid';

    protected $signature = 'matra:export-static';

    protected $description = 'Merender halaman Blade menjadi HTML di static-site/pages untuk versi statis (Vercel)';

    public function handle(): int
    {
        $target = base_path('static-site/pages');
        File::ensureDirectoryExists($target);
        File::delete(File::glob($target.'/*.html'));

        // asset() selalu menghasilkan URL lengkap. Asal sementara ini dibuang agar tautannya relatif ke situs.
        URL::useAssetOrigin(self::ASSET_ORIGIN);

        foreach (Route::getRoutes()->getRoutesByMethod()['GET'] as $route) {
            $html = str_ends_with($route->uri(), '.html') ? $this->render($route) : null;
            if ($html === null) {
                continue;
            }

            File::put($target.'/'.$route->uri(), $this->portable($html));
            $this->line($route->uri());
        }

        $this->info('Selesai. Commit folder static-site agar perubahan ikut tayang di Vercel.');

        return self::SUCCESS;
    }

    private function render(RoutingRoute $route): ?string
    {
        if (isset($route->defaults['view'])) {
            return view($route->defaults['view'])->render();
        }

        // Dashboard memakai closure. Pemeriksaan sesi versi statis dilakukan oleh public/assets/js/index.js.
        $action = $route->getAction('uses');

        // Selain itu adalah pengalihan, yang ditulis di vercel.json.
        return $action instanceof \Closure ? $action()->getContent() : null;
    }

    /** Membuang nilai yang bergantung pada mesin atau waktu ekspor. */
    private function portable(string $html): string
    {
        $html = str_replace(["\r\n", self::ASSET_ORIGIN], ["\n", ''], $html);
        $html = preg_replace('/(\.(?:js|css))\?v=\d+/', '$1', $html);

        // Tanggal pencarian beranda dikosongkan; rooms.js mengisinya dengan tanggal hari ini.
        return preg_replace('/(<input id="home-date"[^>]*\bvalue=")[^"]*"/', '$1"', $html);
    }
}
