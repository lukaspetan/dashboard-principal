import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Sparkles, Upload, Wand2, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const fonts = [
  { name: "Inter", value: "Inter, sans-serif" },
  { name: "Roboto", value: "Roboto, sans-serif" },
  { name: "Playfair Display", value: "Playfair Display, serif" },
  { name: "Fira Code", value: "Fira Code, monospace" },
  { name: "Poppins", value: "Poppins, sans-serif" },
  { name: "Space Grotesk", value: "Space Grotesk, sans-serif" },
];

const gradientDirections = [
  { name: "Diagonal ↘", value: "to bottom right" },
  { name: "Diagonal ↙", value: "to bottom left" },
  { name: "Vertical ↓", value: "to bottom" },
  { name: "Horizontal →", value: "to right" },
  { name: "Radial", value: "radial" },
];

const sizes = [16, 32, 48, 64, 96, 128, 180, 192, 256, 512];

type BackgroundType = "solid" | "gradient";

export function FaviconGenerator() {
  const [text, setText] = useState("L");
  const [bgType, setBgType] = useState<BackgroundType>("solid");
  const [bgColor, setBgColor] = useState("#0891b2");
  const [gradientColor1, setGradientColor1] = useState("#667eea");
  const [gradientColor2, setGradientColor2] = useState("#764ba2");
  const [gradientDirection, setGradientDirection] = useState("to bottom right");
  const [textColor, setTextColor] = useState("#ffffff");
  const [font, setFont] = useState(fonts[0].value);
  const [borderRadius, setBorderRadius] = useState(20);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const drawFavicon = (size: number, canvas?: HTMLCanvasElement) => {
    const targetCanvas = canvas || canvasRef.current;
    if (!targetCanvas) return;

    const ctx = targetCanvas.getContext("2d");
    if (!ctx) return;

    targetCanvas.width = size;
    targetCanvas.height = size;

    const radius = (borderRadius / 100) * (size / 2);

    // Create clipping path for rounded corners
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(size - radius, 0);
    ctx.quadraticCurveTo(size, 0, size, radius);
    ctx.lineTo(size, size - radius);
    ctx.quadraticCurveTo(size, size, size - radius, size);
    ctx.lineTo(radius, size);
    ctx.quadraticCurveTo(0, size, 0, size - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.clip();

    // Background
    if (uploadedImage) {
      const img = new Image();
      img.src = uploadedImage;
      ctx.drawImage(img, 0, 0, size, size);
    } else if (bgType === "gradient") {
      let gradient;
      if (gradientDirection === "radial") {
        gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      } else {
        const coords = getGradientCoords(gradientDirection, size);
        gradient = ctx.createLinearGradient(coords.x1, coords.y1, coords.x2, coords.y2);
      }
      gradient.addColorStop(0, gradientColor1);
      gradient.addColorStop(1, gradientColor2);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    } else {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);
    }

    // Text (only if no uploaded image)
    if (!uploadedImage) {
      ctx.fillStyle = textColor;
      ctx.font = `bold ${size * 0.6}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text.slice(0, 2), size / 2, size / 2 + size * 0.05);
    }
  };

  const getGradientCoords = (direction: string, size: number) => {
    switch (direction) {
      case "to bottom right":
        return { x1: 0, y1: 0, x2: size, y2: size };
      case "to bottom left":
        return { x1: size, y1: 0, x2: 0, y2: size };
      case "to bottom":
        return { x1: 0, y1: 0, x2: 0, y2: size };
      case "to right":
        return { x1: 0, y1: 0, x2: size, y2: 0 };
      default:
        return { x1: 0, y1: 0, x2: size, y2: size };
    }
  };

  useEffect(() => {
    if (uploadedImage) {
      const img = new Image();
      img.onload = () => drawFavicon(256);
      img.src = uploadedImage;
    } else {
      drawFavicon(256);
    }
  }, [text, bgType, bgColor, gradientColor1, gradientColor2, gradientDirection, textColor, font, borderRadius, uploadedImage]);

  const downloadFavicon = (size: number) => {
    const canvas = document.createElement("canvas");
    
    if (uploadedImage) {
      const img = new Image();
      img.onload = () => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        
        canvas.width = size;
        canvas.height = size;
        
        const radius = (borderRadius / 100) * (size / 2);
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(size - radius, 0);
        ctx.quadraticCurveTo(size, 0, size, radius);
        ctx.lineTo(size, size - radius);
        ctx.quadraticCurveTo(size, size, size - radius, size);
        ctx.lineTo(radius, size);
        ctx.quadraticCurveTo(0, size, 0, size - radius);
        ctx.lineTo(0, radius);
        ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        ctx.clip();
        
        ctx.drawImage(img, 0, 0, size, size);
        
        const link = document.createElement("a");
        link.download = `favicon-${size}x${size}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      };
      img.src = uploadedImage;
    } else {
      drawFavicon(size, canvas);
      const link = document.createElement("a");
      link.download = `favicon-${size}x${size}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    }
  };

  const downloadAllSizes = () => {
    sizes.forEach((size, index) => {
      setTimeout(() => downloadFavicon(size), index * 200);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearUploadedImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const generateAIImage = async () => {
    if (!aiPrompt.trim()) {
      toast.error("Digite uma descrição para gerar a imagem");
      return;
    }

    setIsGeneratingAI(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-favicon-image", {
        body: { prompt: aiPrompt },
      });

      if (error) throw error;

      if (data?.imageUrl) {
        setUploadedImage(data.imageUrl);
        toast.success("Imagem gerada com sucesso!");
      }
    } catch (error) {
      console.error("Error generating AI image:", error);
      toast.error("Erro ao gerar imagem. Tente novamente.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/50 text-accent-foreground text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Gerador de Favicon
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Crie seu Favicon em segundos
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Gere favicons personalizados com texto, gradientes, imagens ou IA.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Controls */}
          <Card className="p-6 space-y-6 bg-card/50 backdrop-blur border-border/50">
            <Tabs defaultValue="text" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="text">Texto</TabsTrigger>
                <TabsTrigger value="image">Imagem</TabsTrigger>
                <TabsTrigger value="ai">IA</TabsTrigger>
              </TabsList>

              <TabsContent value="text" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="text" className="text-foreground">Texto ou Emoji</Label>
                  <Input
                    id="text"
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      clearUploadedImage();
                    }}
                    placeholder="Ex: A, 🚀, AB"
                    maxLength={2}
                    className="text-2xl text-center h-14 bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Fonte</Label>
                  <Select value={font} onValueChange={setFont}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fonts.map((f) => (
                        <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                          {f.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="textColor" className="text-foreground">Cor do Texto</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      id="textColor"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-14 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="flex-1 bg-background/50"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="image" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Upload de Imagem</Label>
                  <div className="flex flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-20 border-dashed"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      {uploadedImage ? "Trocar Imagem" : "Selecionar Imagem"}
                    </Button>
                    {uploadedImage && (
                      <Button variant="ghost" size="sm" onClick={clearUploadedImage}>
                        Remover imagem
                      </Button>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ai" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Descreva o Favicon</Label>
                  <Input
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Ex: um foguete espacial minimalista"
                    className="bg-background/50"
                  />
                </div>
                <Button
                  onClick={generateAIImage}
                  disabled={isGeneratingAI}
                  className="w-full"
                >
                  {isGeneratingAI ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 mr-2" />
                      Gerar com IA
                    </>
                  )}
                </Button>
              </TabsContent>
            </Tabs>

            {/* Background Options (only when no uploaded image) */}
            {!uploadedImage && (
              <div className="space-y-4 pt-4 border-t border-border/50">
                <div className="space-y-2">
                  <Label className="text-foreground">Tipo de Fundo</Label>
                  <Select value={bgType} onValueChange={(v) => setBgType(v as BackgroundType)}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solid">Cor Sólida</SelectItem>
                      <SelectItem value="gradient">Gradiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {bgType === "solid" ? (
                  <div className="space-y-2">
                    <Label htmlFor="bgColor" className="text-foreground">Cor de Fundo</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        id="bgColor"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-14 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="flex-1 bg-background/50"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-foreground">Cor 1</Label>
                        <div className="flex gap-2">
                          <Input
                            type="color"
                            value={gradientColor1}
                            onChange={(e) => setGradientColor1(e.target.value)}
                            className="w-14 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={gradientColor1}
                            onChange={(e) => setGradientColor1(e.target.value)}
                            className="flex-1 bg-background/50"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-foreground">Cor 2</Label>
                        <div className="flex gap-2">
                          <Input
                            type="color"
                            value={gradientColor2}
                            onChange={(e) => setGradientColor2(e.target.value)}
                            className="w-14 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={gradientColor2}
                            onChange={(e) => setGradientColor2(e.target.value)}
                            className="flex-1 bg-background/50"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-foreground">Direção do Gradiente</Label>
                      <Select value={gradientDirection} onValueChange={setGradientDirection}>
                        <SelectTrigger className="bg-background/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {gradientDirections.map((d) => (
                            <SelectItem key={d.value} value={d.value}>
                              {d.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Border Radius */}
            <div className="space-y-2">
              <Label className="text-foreground">Arredondamento: {borderRadius}%</Label>
              <input
                type="range"
                min="0"
                max="100"
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <Button onClick={downloadAllSizes} className="w-full" size="lg">
              <Download className="w-4 h-4 mr-2" />
              Baixar Todos os Tamanhos ({sizes.length})
            </Button>
          </Card>

          {/* Preview */}
          <Card className="p-6 bg-card/50 backdrop-blur border-border/50">
            <Label className="text-foreground mb-4 block">Preview</Label>

            {/* Main Preview */}
            <div className="flex justify-center mb-8">
              <div className="p-8 rounded-2xl bg-background/30 border border-border/30">
                <canvas
                  ref={canvasRef}
                  className="w-32 h-32"
                  style={{ imageRendering: "pixelated" }}
                />
              </div>
            </div>

            {/* Size Previews */}
            <div className="space-y-4">
              <Label className="text-muted-foreground text-sm">Tamanhos disponíveis ({sizes.length})</Label>
              <div className="grid grid-cols-5 gap-3">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => downloadFavicon(size)}
                    className="group flex flex-col items-center gap-2 p-2 rounded-lg bg-background/30 border border-border/30 hover:border-primary/50 hover:bg-primary/5 transition-all"
                  >
                    <div
                      className="rounded flex items-center justify-center overflow-hidden"
                      style={{
                        width: Math.min(size, 40),
                        height: Math.min(size, 40),
                        background: uploadedImage
                          ? `url(${uploadedImage}) center/cover`
                          : bgType === "gradient"
                          ? `linear-gradient(${gradientDirection === "radial" ? "135deg" : gradientDirection}, ${gradientColor1}, ${gradientColor2})`
                          : bgColor,
                        borderRadius: `${(borderRadius / 100) * (Math.min(size, 40) / 2)}px`,
                      }}
                    >
                      {!uploadedImage && (
                        <span
                          style={{
                            color: textColor,
                            fontFamily: font,
                            fontSize: Math.min(size, 40) * 0.5,
                            fontWeight: "bold",
                          }}
                        >
                          {text.slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                      {size}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Footer */}
        <p className="text-center text-muted-foreground text-sm">
          Clique em qualquer tamanho para baixar individualmente
        </p>
      </div>
    </div>
  );
}
