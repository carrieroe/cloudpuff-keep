# Tiny static file server for local testing: perl tools/serve.pl [port]
# Listens on 127.0.0.1 only and serves only files inside the project folder.
use strict; use warnings; use IO::Socket::INET; use FindBin;
my $root = "$FindBin::Bin/.."; my $port = shift || 8123;
my %type = (html => 'text/html; charset=utf-8', js => 'text/javascript; charset=utf-8', png => 'image/png');
my $srv = IO::Socket::INET->new(LocalAddr => '127.0.0.1', LocalPort => $port, Listen => 20, ReuseAddr => 1) or die "cannot listen on $port: $!";
$| = 1; print "http://localhost:$port\n";
while (my $c = $srv->accept) {
  my $line = <$c> // ''; while (my $h = <$c>) { last if $h =~ /^\r?\n$/ }
  my ($path) = $line =~ m{^GET /([\w./-]*)}; $path = '' unless defined $path; $path = 'index.html' if $path eq '';
  my ($code, $body, $ext) = ('404 Not Found', 'not found', 'html');
  if ($path !~ /\.\./ && $path !~ m{(^|/)\.} && -f "$root/$path" && open(my $f, '<:raw', "$root/$path")) { local $/; $body = <$f>; $code = '200 OK'; ($ext) = $path =~ /\.(\w+)$/; }
  print $c "HTTP/1.1 $code\r\nContent-Type: " . ($type{$ext // ''} || 'application/octet-stream') . "\r\nContent-Length: " . length($body) . "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n" . $body;
  close $c;
}
