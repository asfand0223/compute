using System.ComponentModel.DataAnnotations.Schema;

namespace Compute.Api.Entities;

[Table("orders")]
public class Order
{
    [Column("id")]
    public long Id { get; set; }

    [Column("reference")]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public Guid Reference { get; set; }

    [Column("idempotency_key")]
    public Guid IdempotencyKey { get; set; }

    [Column("status")]
    public string Status { get; set; } = "pending";

    [Column("email")]
    public string Email { get; set; } = null!;

    [Column("full_name")]
    public string FullName { get; set; } = null!;

    [Column("phone")]
    public string? Phone { get; set; }

    [Column("address_line1")]
    public string AddressLine1 { get; set; } = null!;

    [Column("address_line2")]
    public string? AddressLine2 { get; set; }

    [Column("city")]
    public string City { get; set; } = null!;

    [Column("postcode")]
    public string Postcode { get; set; } = null!;

    [Column("country")]
    public string Country { get; set; } = "GB";

    [Column("total")]
    public decimal Total { get; set; }

    [Column("created_at")]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public DateTime CreatedAt { get; set; }

    [Column("updated_at")]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public DateTime UpdatedAt { get; set; }

    public List<OrderItem> Items { get; set; } = [];
    public List<Payment> Payments { get; set; } = [];
}
