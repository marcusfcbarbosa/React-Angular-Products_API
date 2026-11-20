using System.ComponentModel.DataAnnotations;
namespace ReactDotNetCrud.Application.DTOs.Products;
public class ProductRequest
{
    [Required, StringLength(200, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
    [Range(typeof(decimal), "0", "9999999999999999")]
    public decimal Price { get; set; }
    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }
}