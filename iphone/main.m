/* No Ads Arcade for iPhone: one full screen page that lives inside the app. */
#if __has_include(<UIKit/UIKit.h>)
#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#else
/* only the handful of names this file uses, written out by hand */
typedef signed char BOOL_; typedef _Bool BOOL; typedef long NSInteger; typedef unsigned long NSUInteger; typedef double CGFloat;
#define YES ((BOOL)1)
#define NO ((BOOL)0)
#define nil ((id)0)
typedef struct { CGFloat x, y; } CGPoint; typedef struct { CGFloat width, height; } CGSize; typedef struct { CGPoint origin; CGSize size; } CGRect; typedef struct { CGFloat top, left, bottom, right; } UIEdgeInsets;
typedef struct objc_selector *SEL;
@class NSString, NSData, NSMutableDictionary, WKUserContentController, WKUserScript, WKScriptMessage, NSURL, NSURLRequest, NSDictionary, NSBundle, NSHTTPURLResponse, NSError, UIView, UIColor, UIScreen, UIWindow, UIApplication, UIScrollView, WKWebView, WKWebViewConfiguration, WKPreferences;
__attribute__((objc_root_class)) @interface NSObject
+ (id)alloc; - (id)init; + (id)new; - (BOOL)isKindOfClass:(Class)c; - (BOOL)isEqual:(id)o; - (BOOL)respondsToSelector:(SEL)s; @end
@interface NSString : NSObject + (NSString *)stringWithFormat:(NSString *)f, ...; - (id)initWithData:(NSData *)d encoding:(NSUInteger)e; - (NSData *)dataUsingEncoding:(NSUInteger)e; - (BOOL)hasPrefix:(NSString *)p; - (BOOL)hasSuffix:(NSString *)p; - (BOOL)containsString:(NSString *)p; - (NSString *)stringByAppendingString:(NSString *)p; - (NSUInteger)length; - (unsigned short)characterAtIndex:(NSUInteger)i; @end
@interface UIResponder : NSObject @end
@interface UIViewController : UIResponder
- (void)viewDidLoad; - (void)viewDidLayoutSubviews; - (void)viewSafeAreaInsetsDidChange; @property (nonatomic, strong) UIView *view; - (void)setNeedsUpdateOfHomeIndicatorAutoHidden; @end
extern Class NSClassFromString(NSString *);
extern int UIApplicationMain(int, char **, NSString *, NSString *);
@interface NSURL : NSObject + (NSURL *)URLWithString:(NSString *)s; - (NSString *)path; - (NSString *)host; - (NSString *)absoluteString; - (NSString *)lastPathComponent; @end
@interface NSURLRequest : NSObject + (NSURLRequest *)requestWithURL:(NSURL *)u; - (NSURL *)URL; @end
@interface NSData : NSObject + (NSData *)dataWithContentsOfFile:(NSString *)p; + (NSData *)data; - (NSUInteger)length; - (id)initWithBase64EncodedString:(NSString *)s options:(NSUInteger)o; @end
@interface UIImage : NSObject + (id)imageWithData:(NSData *)d; @end
@interface NSBundle : NSObject + (NSBundle *)mainBundle; - (NSString *)resourcePath; @end
@interface NSDictionary : NSObject + (NSDictionary *)dictionaryWithObject:(id)o forKey:(id)k; @end
@interface NSMutableDictionary : NSDictionary + (id)dictionary; - (void)setObject:(id)o forKey:(id)k; @end
@interface NSHTTPURLResponse : NSObject - (id)initWithURL:(NSURL *)u statusCode:(NSInteger)c HTTPVersion:(NSString *)v headerFields:(NSDictionary *)h; @end
@interface UIColor : NSObject + (UIColor *)colorWithRed:(CGFloat)r green:(CGFloat)g blue:(CGFloat)b alpha:(CGFloat)a; @end
@interface UIScreen : NSObject + (UIScreen *)mainScreen; - (CGRect)bounds; @end
@interface UIView : UIResponder - (id)initWithFrame:(CGRect)f; - (void)addSubview:(UIView *)v; @property (nonatomic) CGRect frame; @property (nonatomic, readonly) CGRect bounds; @property (nonatomic, readonly) UIEdgeInsets safeAreaInsets; @property (nonatomic, strong) UIColor *backgroundColor; @property (nonatomic) BOOL opaque; @end
@interface UIWindow : UIView @property (nonatomic, strong) UIViewController *rootViewController; - (void)makeKeyAndVisible; @end
@interface UIApplication : UIResponder @property (nonatomic) BOOL idleTimerDisabled; + (UIApplication *)sharedApplication; - (void)openURL:(NSURL *)u options:(NSDictionary *)o completionHandler:(void (^)(BOOL))h; @end
@interface UIScrollView : UIView @property (nonatomic) BOOL bounces; @property (nonatomic) BOOL scrollEnabled; @property (nonatomic) NSInteger contentInsetAdjustmentBehavior; @end
@protocol NSObject @end
@protocol UIApplicationDelegate <NSObject> @end
@protocol WKNavigationDelegate <NSObject> @end
@protocol WKURLSchemeTask <NSObject> - (NSURLRequest *)request; - (void)didReceiveResponse:(id)r; - (void)didReceiveData:(NSData *)d; - (void)didFinish; @end
@protocol WKURLSchemeHandler <NSObject> - (void)webView:(WKWebView *)w startURLSchemeTask:(id<WKURLSchemeTask>)t; - (void)webView:(WKWebView *)w stopURLSchemeTask:(id<WKURLSchemeTask>)t; @end
@protocol WKScriptMessageHandler <NSObject> - (void)userContentController:(WKUserContentController *)c didReceiveScriptMessage:(WKScriptMessage *)m; @end
@interface WKScriptMessage : NSObject - (id)body; - (NSString *)name; @end
@interface WKUserScript : NSObject - (id)initWithSource:(NSString *)s injectionTime:(NSInteger)t forMainFrameOnly:(BOOL)m; @end
@interface WKUserContentController : NSObject - (void)addUserScript:(WKUserScript *)s; - (void)addScriptMessageHandler:(id<WKScriptMessageHandler>)h name:(NSString *)n; @end
@class WKNavigation;
@interface WKWebViewConfiguration : NSObject @property (nonatomic, strong) WKUserContentController *userContentController; - (void)setURLSchemeHandler:(id<WKURLSchemeHandler>)h forURLScheme:(NSString *)s; @property (nonatomic) BOOL allowsInlineMediaPlayback; @property (nonatomic) NSUInteger mediaTypesRequiringUserActionForPlayback; @end
@interface WKWebView : UIView - (id)initWithFrame:(CGRect)f configuration:(WKWebViewConfiguration *)c; - (id)loadRequest:(NSURLRequest *)r; - (void)evaluateJavaScript:(NSString *)s completionHandler:(void (^)(id, id))h; @property (nonatomic, readonly) UIScrollView *scrollView; @property (nonatomic, weak) id<WKNavigationDelegate> navigationDelegate; @end
extern void *dlopen(const char *, int); extern void *dlsym(void *, const char *);
#endif
#if __has_include(<UIKit/UIKit.h>)
#include <dlfcn.h>
#endif
/* look classes up while running, so it doesn't matter which part of iOS they live in */
#define K(n) ((Class)NSClassFromString(@#n))
static NSString *const Home = @"dropblast://app/index.html";

/* a copy of every save goes in the phone's keychain. that stays behind if the app is deleted, so a new install can find it */
static id Word(void *lib, const char *n) { void **p = (void **)dlsym(lib, n); return p ? (__bridge id)*p : nil; }
static NSMutableDictionary *Kept(void *lib) {
    id cls = Word(lib, "kSecClass"), pw = Word(lib, "kSecClassGenericPassword"), sv = Word(lib, "kSecAttrService"), ac = Word(lib, "kSecAttrAccount");
    if (!cls || !pw || !sv || !ac) return nil;
    NSMutableDictionary *q = [K(NSMutableDictionary) dictionary];
    [q setObject:pw forKey:cls]; [q setObject:@"no-ads-arcade" forKey:sv]; [q setObject:@"saves" forKey:ac];
    return q;
}
static void *Locks(void) { return dlopen("/System/Library/Frameworks/Security.framework/Security", 2); }
static NSString *KeptRead(void) {
    void *lib = Locks(); if (!lib) return nil;
    NSMutableDictionary *q = Kept(lib); id want = Word(lib, "kSecReturnData"), yes = nil;
    void *cf = dlopen("/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation", 2); if (cf) yes = Word(cf, "kCFBooleanTrue");
    int (*get)(void *, void **) = (int (*)(void *, void **))dlsym(lib, "SecItemCopyMatching");
    if (!q || !want || !yes || !get) return nil;
    [q setObject:yes forKey:want];
    void *got = 0; if (get((__bridge void *)q, &got) != 0 || !got) return nil;
    return [[K(NSString) alloc] initWithData:(__bridge_transfer NSData *)got encoding:4];
}
static void KeptWrite(NSString *t) {
    void *lib = Locks(); if (!lib) return;
    NSMutableDictionary *q = Kept(lib); id val = Word(lib, "kSecValueData"), when = Word(lib, "kSecAttrAccessible"), first = Word(lib, "kSecAttrAccessibleAfterFirstUnlock");
    int (*add)(void *, void **) = (int (*)(void *, void **))dlsym(lib, "SecItemAdd"), (*del)(void *) = (int (*)(void *))dlsym(lib, "SecItemDelete");
    if (!q || !val || !add || !del) return;
    del((__bridge void *)q);
    [q setObject:[t dataUsingEncoding:4] forKey:val]; if (when && first) [q setObject:first forKey:when];
    add((__bridge void *)q, 0);
}

@interface DBPages : NSObject <WKURLSchemeHandler> @end
@implementation DBPages
/* every file the page asks for comes from the www folder inside the app */
static NSString *Kind(NSString *p) {
    if ([p hasSuffix:@".html"]) return @"text/html; charset=utf-8";
    if ([p hasSuffix:@".js"]) return @"text/javascript; charset=utf-8";
    if ([p hasSuffix:@".css"]) return @"text/css; charset=utf-8";
    if ([p hasSuffix:@".mp3"]) return @"audio/mpeg";
    if ([p hasSuffix:@".woff2"]) return @"font/woff2";
    if ([p hasSuffix:@".png"]) return @"image/png";
    return @"application/octet-stream";
}
- (void)webView:(WKWebView *)w startURLSchemeTask:(id<WKURLSchemeTask>)t {
    NSURL *u = [[t request] URL];
    NSString *p = [u path];
    NSData *d = p && [p length] > 1 && ![p containsString:@".."] ? [K(NSData) dataWithContentsOfFile:[[[[K(NSBundle) mainBundle] resourcePath] stringByAppendingString:@"/www"] stringByAppendingString:p]] : nil;
    NSHTTPURLResponse *r = [[K(NSHTTPURLResponse) alloc] initWithURL:u statusCode:(d ? 200 : 404) HTTPVersion:@"HTTP/1.1" headerFields:[K(NSDictionary) dictionaryWithObject:Kind(p ? p : @"") forKey:@"Content-Type"]];
    [t didReceiveResponse:r];
    [t didReceiveData:(d ? d : [K(NSData) data])];
    [t didFinish];
}
- (void)webView:(WKWebView *)w stopURLSchemeTask:(id<WKURLSchemeTask>)t { }
@end

@interface DBScreen : UIViewController <WKNavigationDelegate, WKScriptMessageHandler> @end
@implementation DBScreen { WKWebView *web; DBPages *pages; NSString *incoming; BOOL ready; }
- (void)viewDidLoad {
    [super viewDidLoad];
    UIColor *night = [K(UIColor) colorWithRed:20/255. green:23/255. blue:43/255. alpha:1];
    self.view.backgroundColor = night;
    WKWebViewConfiguration *c = [[K(WKWebViewConfiguration) alloc] init];
    pages = [[DBPages alloc] init];
    [c setURLSchemeHandler:pages forURLScheme:@"dropblast"];
    [c.userContentController addScriptMessageHandler:self name:@"keep"];
    [c.userContentController addScriptMessageHandler:self name:@"web"]; [c.userContentController addScriptMessageHandler:self name:@"photo"];
    NSString *old = KeptRead();
    if (old && [old hasPrefix:@"DROP"]) [c.userContentController addUserScript:[[K(WKUserScript) alloc] initWithSource:[K(NSString) stringWithFormat:@"window.KEPT='%@'", old] injectionTime:0 forMainFrameOnly:YES]];
    c.allowsInlineMediaPlayback = YES;
    c.mediaTypesRequiringUserActionForPlayback = 0;
#ifdef PROBE
    /* test builds only: open everything once and write down how it went */
    [c.userContentController addScriptMessageHandler:self name:@"probe"];
    [c.userContentController addUserScript:[[WKUserScript alloc] initWithSource:[NSString stringWithContentsOfFile:[[NSBundle mainBundle] pathForResource:@"probe" ofType:@"js"] encoding:NSUTF8StringEncoding error:nil] injectionTime:0 forMainFrameOnly:YES]];
#endif
    web = [[K(WKWebView) alloc] initWithFrame:self.view.bounds configuration:c];
    web.backgroundColor = night;
    [web setOpaque:NO];
    web.scrollView.bounces = NO;
    web.scrollView.scrollEnabled = NO;
    web.scrollView.contentInsetAdjustmentBehavior = 2;
    web.navigationDelegate = self;
    [self.view addSubview:web];
    [web loadRequest:[K(NSURLRequest) requestWithURL:[K(NSURL) URLWithString:Home]]];
}
- (void)userContentController:(WKUserContentController *)u didReceiveScriptMessage:(WKScriptMessage *)m {
    id t = [m body];
#ifdef PROBE
    if ([[m name] isEqual:@"probe"]) { [(NSString *)t writeToFile:[NSHomeDirectory() stringByAppendingPathComponent:@"Documents/probe.txt"] atomically:YES encoding:NSUTF8StringEncoding error:nil]; return; }
#endif
    /* a picture from photo mode goes in the camera roll. iOS asks first */
    if ([[m name] isEqual:@"photo"]) {
        if (![t isKindOfClass:K(NSString)] || [(NSString *)t length] > 24000000) return;
        NSData *d = [[K(NSData) alloc] initWithBase64EncodedString:(NSString *)t options:1];
        id img = d ? [K(UIImage) imageWithData:d] : nil;
        void (*save)(id, id, SEL, void *) = (void (*)(id, id, SEL, void *))dlsym(dlopen("/System/Library/Frameworks/UIKit.framework/UIKit", 1), "UIImageWriteToSavedPhotosAlbum");
        if (img && save) save(img, nil, (SEL)0, 0);
        return;
    }
    /* open the website, with the saves tucked into the address. only ever our own page */
    if ([t isKindOfClass:K(NSString)] && [(NSString *)t hasPrefix:@"https://sanoha0.github.io/no-ads-arcade/#"]) {
        NSURL *u = [K(NSURL) URLWithString:(NSString *)t];
        if (u) [[K(UIApplication) sharedApplication] openURL:u options:[K(NSMutableDictionary) dictionary] completionHandler:nil];
        return;
    }
    if ([t isKindOfClass:K(NSString)] && [(NSString *)t hasPrefix:@"DROP"]) KeptWrite((NSString *)t);
}
/* saves that came from the website. plain letters only, so nothing in there can be more than text */
- (void)bring:(NSString *)s {
    NSUInteger n = [s length];
    if (n < 8 || n > 4000000 || ![s hasPrefix:@"DROP"]) return;
    for (NSUInteger i = 0; i < n; i++) { unsigned short c = [s characterAtIndex:i]; if (!((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c == '.' || c == '-' || c == '_')) return; }
    incoming = s;
    if (ready) [self hand];
}
- (void)hand {
    if (!incoming) return;
    [web evaluateJavaScript:[K(NSString) stringWithFormat:@"window.INCOMING='%@';window.dropWake&&dropWake()", incoming] completionHandler:nil];
    incoming = nil;
}
- (void)webView:(WKWebView *)w didFinishNavigation:(WKNavigation *)n { ready = YES; [self hand]; }
/* keep clear of the notch and the home bar */
- (void)place {
    CGRect b = self.view.bounds;
    UIEdgeInsets i = self.view.safeAreaInsets;
    CGFloat low = i.bottom * .5;
    b.origin.x += i.left; b.origin.y += i.top; b.size.width -= i.left + i.right; b.size.height -= i.top + low;
    web.frame = b;
}
- (void)viewDidLayoutSubviews { [super viewDidLayoutSubviews]; [self place]; }
- (void)viewSafeAreaInsetsDidChange { [super viewSafeAreaInsetsDidChange]; [self place]; }
- (BOOL)prefersStatusBarHidden { return YES; }
- (BOOL)prefersHomeIndicatorAutoHidden { return YES; }
- (NSUInteger)preferredScreenEdgesDeferringSystemGestures { return 15; }
- (NSUInteger)supportedInterfaceOrientations { return 30; }
/* if iOS throws the page away to save memory, bring it back */
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)w { [w loadRequest:[K(NSURLRequest) requestWithURL:[K(NSURL) URLWithString:Home]]]; }
@end

@interface DBApp : UIResponder <UIApplicationDelegate> @property (nonatomic, strong) UIWindow *window; @end
@implementation DBApp
- (BOOL)application:(UIApplication *)a didFinishLaunchingWithOptions:(NSDictionary *)o {
    a.idleTimerDisabled = YES;
    self.window = [[K(UIWindow) alloc] initWithFrame:[[K(UIScreen) mainScreen] bounds]];
    self.window.rootViewController = [[DBScreen alloc] init];
    [self.window makeKeyAndVisible];
    return YES;
}
- (BOOL)application:(UIApplication *)a openURL:(NSURL *)u options:(NSDictionary *)o {
    [(DBScreen *)self.window.rootViewController bring:[u lastPathComponent]];
    return YES;
}
@end
int main(int argc, char **argv) { @autoreleasepool { return UIApplicationMain(argc, argv, (NSString *)nil, @"DBApp"); } }
